import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Prescription, Patient, MedicineInventory, Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  status: z.enum(["draft", "issued", "routed_to_pharmacy", "dispensed", "cancelled"]).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const prescription = await Prescription.findById(id)
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .populate("items.medicineId")
    .lean();

  if (!prescription) return buildApiError("Prescription not found", 404);
  return buildApiSuccess(prescription);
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

  const prescription = await Prescription.findById(id);
  if (!prescription) return buildApiError("Prescription not found", 404);

  // Pharmacist dispense flow
  if (parsed.data.status === "dispensed") {
    if (session.user.role !== "pharmacist") return buildApiError("Forbidden", 403);

    // Deduct inventory
    for (const item of prescription.items) {
      await MedicineInventory.findByIdAndUpdate(
        item.medicineId,
        { $inc: { stockQuantity: -item.quantity } }
      );
    }

    prescription.dispensedBy = session.user.id as unknown as typeof prescription.dispensedBy;
    prescription.dispensedAt = new Date();

    // Notify patient
    const patient = await Patient.findById(prescription.patientId).lean();
    if (patient) {
      await Notification.create({
        recipientUserId: patient.userId,
        type: "prescription_dispensed",
        title: "Medicine Dispensed",
        message: "Your prescription medicines have been dispensed. Please collect from pharmacy.",
        metadata: { prescriptionId: prescription._id },
      });
    }
  }

  prescription.status = parsed.data.status ?? prescription.status;
  await prescription.save();

  return buildApiSuccess(prescription);
}
