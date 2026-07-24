import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Appointment, Patient, Doctor, Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  status: z
    .enum(["pending", "confirmed", "checked_in", "in_consultation", "completed", "cancelled", "no_show"])
    .optional(),
  consultationNotes: z.string().optional(),
  reasonForVisit: z.string().optional(),
  scheduledStart: z.string().optional(),
  scheduledEnd: z.string().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const appointment = await Appointment.findById(id)
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .populate("prescriptionId")
    .lean();

  if (!appointment) return buildApiError("Appointment not found", 404);

  return buildApiSuccess(appointment);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  const appointment = await Appointment.findById(id);
  if (!appointment) return buildApiError("Appointment not found", 404);

  const prevStatus = appointment.status;

  Object.assign(appointment, parsed.data);
  if (parsed.data.scheduledStart) appointment.scheduledStart = new Date(parsed.data.scheduledStart);
  if (parsed.data.scheduledEnd) appointment.scheduledEnd = new Date(parsed.data.scheduledEnd);

  await appointment.save();

  // Send notification on status change
  if (parsed.data.status && parsed.data.status !== prevStatus) {
    const patient = await Patient.findById(appointment.patientId).lean();
    if (patient && parsed.data.status === "confirmed") {
      await Notification.create({
        recipientUserId: patient.userId,
        type: "appointment_confirmed",
        title: "Appointment Confirmed",
        message: `Your appointment on ${appointment.scheduledStart.toDateString()} has been confirmed.`,
        metadata: { appointmentId: appointment._id },
      });
    }
    if (patient && parsed.data.status === "cancelled") {
      await Notification.create({
        recipientUserId: patient.userId,
        type: "appointment_cancelled",
        title: "Appointment Cancelled",
        message: `Your appointment on ${appointment.scheduledStart.toDateString()} has been cancelled.`,
        metadata: { appointmentId: appointment._id },
      });
    }
  }

  return buildApiSuccess(appointment);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (!["receptionist", "doctor"].includes(session.user.role)) {
    return buildApiError("Forbidden", 403);
  }

  const { id } = await params;
  await connectDB();

  const appointment = await Appointment.findByIdAndUpdate(
    id,
    { status: "cancelled" },
    { new: true }
  );
  if (!appointment) return buildApiError("Appointment not found", 404);

  const patient = await Patient.findById(appointment.patientId).lean();
  if (patient) {
    await Notification.create({
      recipientUserId: patient.userId,
      type: "appointment_cancelled",
      title: "Appointment Cancelled",
      message: `Your appointment has been cancelled.`,
      metadata: { appointmentId: appointment._id },
    });
  }

  return buildApiSuccess({ message: "Appointment cancelled" });
}
