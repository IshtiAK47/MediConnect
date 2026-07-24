import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Bill, Patient, Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  paymentStatus: z.enum(["pending", "paid", "partially_paid", "cancelled", "refunded"]).optional(),
  paymentMethod: z.string().optional(),
  notes: z.string().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const bill = await Bill.findById(id)
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate("appointmentId")
    .lean();

  if (!bill) return buildApiError("Bill not found", 404);
  return buildApiSuccess(bill);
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

  const bill = await Bill.findById(id);
  if (!bill) return buildApiError("Bill not found", 404);

  if (parsed.data.paymentStatus) bill.paymentStatus = parsed.data.paymentStatus;
  if (parsed.data.paymentMethod) bill.paymentMethod = parsed.data.paymentMethod;
  if (parsed.data.notes) bill.notes = parsed.data.notes;

  if (parsed.data.paymentStatus === "paid") {
    bill.paidAt = new Date();

    const patient = await Patient.findById(bill.patientId).lean();
    if (patient) {
      await Notification.create({
        recipientUserId: patient.userId,
        type: "bill_paid",
        title: "Payment Confirmed",
        message: `Your payment of GHS ${bill.totalAmount.toFixed(2)} has been confirmed.`,
        metadata: { billId: bill._id },
      });
    }
  }

  await bill.save();
  return buildApiSuccess(bill);
}
