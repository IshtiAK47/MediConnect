import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Appointment, Patient, Doctor, Notification, Bill } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const createSchema = z.object({
  patientId: z.string().min(1),
  doctorId: z.string().min(1),
  scheduledStart: z.string(),
  scheduledEnd: z.string().optional(),
  reasonForVisit: z.string().optional(),
});

const APPOINTMENT_DURATION_MINUTES = 30;

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  await connectDB();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const doctorId = searchParams.get("doctorId");
  const patientId = searchParams.get("patientId");
  const date = searchParams.get("date");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (session.user.role === "patient") {
    const patient = await Patient.findOne({ userId: session.user.id });
    if (!patient) return buildApiSuccess({ appointments: [], total: 0 });
    filter.patientId = patient._id;
  } else if (session.user.role === "doctor") {
    const doctor = await Doctor.findOne({ userId: session.user.id });
    if (!doctor) return buildApiSuccess({ appointments: [], total: 0 });
    filter.doctorId = doctor._id;
  } else {
    if (doctorId) filter.doctorId = doctorId;
    if (patientId) filter.patientId = patientId;
  }

  if (status) filter.status = status;
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.scheduledStart = { $gte: start, $lte: end };
  }

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .sort({ scheduledStart: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
      .lean(),
    Appointment.countDocuments(filter),
  ]);

  return buildApiSuccess({ appointments, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  const scheduledStart = new Date(parsed.data.scheduledStart);
  const scheduledEnd = parsed.data.scheduledEnd
    ? new Date(parsed.data.scheduledEnd)
    : new Date(scheduledStart.getTime() + APPOINTMENT_DURATION_MINUTES * 60 * 1000);

  // Conflict detection
  const conflict = await Appointment.findOne({
    doctorId: parsed.data.doctorId,
    status: { $in: ["pending", "confirmed", "checked_in", "in_consultation"] },
    $or: [
      { scheduledStart: { $lt: scheduledEnd, $gte: scheduledStart } },
      { scheduledEnd: { $gt: scheduledStart, $lte: scheduledEnd } },
      { scheduledStart: { $lte: scheduledStart }, scheduledEnd: { $gte: scheduledEnd } },
    ],
  });

  if (conflict) return buildApiError("Time slot already booked. Please choose another time.", 409);

  // If patient role, resolve their patientId from userId
  let resolvedPatientId = parsed.data.patientId;
  if (session.user.role === "patient") {
    const myPatient = await Patient.findOne({ userId: session.user.id });
    if (!myPatient) return buildApiError("Patient profile not found", 404);
    resolvedPatientId = myPatient._id.toString();
  }

  const appointment = await Appointment.create({
    patientId: resolvedPatientId,
    doctorId: parsed.data.doctorId,
    createdBy: session.user.id,
    scheduledStart,
    scheduledEnd,
    status: session.user.role === "receptionist" ? "confirmed" : "pending",
    reasonForVisit: parsed.data.reasonForVisit || "",
  });

  // Get patient userId for notification
  const patient = await Patient.findById(parsed.data.patientId).lean();
  if (patient) {
    await Notification.create({
      recipientUserId: patient.userId,
      type: "appointment_confirmed",
      title: "Appointment Booked",
      message: `Your appointment has been scheduled for ${scheduledStart.toDateString()}.`,
      metadata: { appointmentId: appointment._id },
    });
  }

  return buildApiSuccess(appointment, 201);
}
