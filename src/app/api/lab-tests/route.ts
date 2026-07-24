import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { LabTest, Appointment, Patient, Doctor, Notification, User } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const createSchema = z.object({
  appointmentId: z.string().min(1),
  testName: z.string().min(1),
  instructions: z.string().optional(),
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
    if (!patient) return buildApiSuccess({ labTests: [], total: 0 });
    filter.patientId = patient._id;
  } else if (session.user.role === "doctor") {
    const doctor = await Doctor.findOne({ userId: session.user.id });
    if (!doctor) return buildApiSuccess({ labTests: [], total: 0 });
    filter.doctorId = doctor._id;
  }

  if (status) filter.status = status;

  const [labTests, total] = await Promise.all([
    LabTest.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
      .lean(),
    LabTest.countDocuments(filter),
  ]);

  return buildApiSuccess({ labTests, total, page, limit });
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

  const labTest = await LabTest.create({
    appointmentId: appointment._id,
    patientId: appointment.patientId,
    doctorId: doctor._id,
    requestedBy: session.user.id,
    testName: parsed.data.testName,
    instructions: parsed.data.instructions || "",
    status: "requested",
  });

  // Update appointment lab test IDs
  appointment.labTestIds.push(labTest._id);
  await appointment.save();

  return buildApiSuccess(labTest, 201);
}
