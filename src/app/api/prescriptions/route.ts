import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Prescription, Appointment, Patient, Doctor, Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const prescriptionItemSchema = z.object({
  medicineId: z.string().min(1),
  medicineName: z.string().min(1),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  durationDays: z.number().min(1),
  instructions: z.string().optional(),
  quantity: z.number().min(1),
});

const createSchema = z.object({
  appointmentId: z.string().min(1),
  diagnosisNotes: z.string().optional(),
  advice: z.string().optional(),
  items: z.array(prescriptionItemSchema).min(1),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  await connectDB();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};

  if (session.user.role === "patient") {
    const patient = await Patient.findOne({ userId: session.user.id });
    if (!patient) return buildApiSuccess({ prescriptions: [], total: 0 });
    filter.patientId = patient._id;
  } else if (session.user.role === "doctor") {
    const doctor = await Doctor.findOne({ userId: session.user.id });
    if (!doctor) return buildApiSuccess({ prescriptions: [], total: 0 });
    filter.doctorId = doctor._id;
  }

  if (status) filter.status = status;

  const [prescriptions, total] = await Promise.all([
    Prescription.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
      .lean(),
    Prescription.countDocuments(filter),
  ]);

  return buildApiSuccess({ prescriptions, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (session.user.role !== "doctor") return buildApiError("Forbidden", 403);

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  const appointment = await Appointment.findById(parsed.data.appointmentId);
  if (!appointment) return buildApiError("Appointment not found", 404);

  const doctor = await Doctor.findOne({ userId: session.user.id });
  if (!doctor) return buildApiError("Doctor profile not found", 404);

  const prescription = await Prescription.create({
    appointmentId: appointment._id,
    patientId: appointment.patientId,
    doctorId: doctor._id,
    status: "routed_to_pharmacy",
    diagnosisNotes: parsed.data.diagnosisNotes || "",
    advice: parsed.data.advice || "",
    items: parsed.data.items,
  });

  // Update appointment snapshot
  appointment.prescriptionId = prescription._id;
  appointment.prescriptionSnapshot = {
    diagnosisNotes: prescription.diagnosisNotes,
    items: prescription.items,
    issuedAt: new Date(),
  };
  await appointment.save();

  // Notify patient
  const patient = await Patient.findById(appointment.patientId).lean();
  if (patient) {
    await Notification.create({
      recipientUserId: patient.userId,
      type: "prescription_ready",
      title: "Prescription Ready",
      message: "Your doctor has written a prescription. It has been sent to the pharmacy.",
      metadata: { prescriptionId: prescription._id, appointmentId: appointment._id },
    });
  }

  return buildApiSuccess(prescription, 201);
}
