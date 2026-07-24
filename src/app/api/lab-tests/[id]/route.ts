import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { LabTest, Patient, Doctor, Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  status: z
    .enum(["requested", "sample_collected", "in_progress", "completed", "cancelled"])
    .optional(),
  resultSummary: z.string().optional(),
  resultValues: z.record(z.string(), z.unknown()).optional(),
  reportFileUrl: z.string().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const labTest = await LabTest.findById(id)
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .lean();

  if (!labTest) return buildApiError("Lab test not found", 404);
  return buildApiSuccess(labTest);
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

  const labTest = await LabTest.findById(id);
  if (!labTest) return buildApiError("Lab test not found", 404);

  Object.assign(labTest, parsed.data);

  if (parsed.data.status === "completed") {
    labTest.completedAt = new Date();

    // Notify patient and doctor
    const patient = await Patient.findById(labTest.patientId).lean();
    const doctor = await Doctor.findById(labTest.doctorId).lean();

    if (patient && !labTest.notified.patient) {
      await Notification.create({
        recipientUserId: patient.userId,
        type: "lab_report_ready",
        title: "Lab Report Ready",
        message: `Your ${labTest.testName} results are now available.`,
        metadata: { labTestId: labTest._id },
      });
      labTest.notified.patient = true;
    }

    if (doctor && !labTest.notified.doctor) {
      await Notification.create({
        recipientUserId: doctor.userId,
        type: "lab_report_ready",
        title: "Lab Report Ready",
        message: `${labTest.testName} results uploaded for your patient.`,
        metadata: { labTestId: labTest._id },
      });
      labTest.notified.doctor = true;
    }
  }

  await labTest.save();
  return buildApiSuccess(labTest);
}
