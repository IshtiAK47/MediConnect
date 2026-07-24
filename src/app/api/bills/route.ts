import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Bill, Appointment, Patient, Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const lineItemSchema = z.object({
  category: z.enum(["consultation", "medicine", "lab", "other"]),
  description: z.string().min(1),
  quantity: z.number().min(1),
  unitPrice: z.number().min(0),
  amount: z.number().min(0),
  referenceModel: z.string().optional(),
  referenceId: z.string().optional(),
});

const createSchema = z.object({
  appointmentId: z.string().min(1),
  lineItems: z.array(lineItemSchema).min(1),
  tax: z.number().min(0).optional(),
  discount: z.number().min(0).optional(),
  notes: z.string().optional(),
  dueDate: z.string().optional(),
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
    if (!patient) return buildApiSuccess({ bills: [], total: 0 });
    filter.patientId = patient._id;
  }

  if (status) filter.paymentStatus = status;

  const [bills, total] = await Promise.all([
    Bill.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .lean(),
    Bill.countDocuments(filter),
  ]);

  return buildApiSuccess({ bills, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (!["receptionist", "doctor"].includes(session.user.role)) {
    return buildApiError("Forbidden", 403);
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  const appointment = await Appointment.findById(parsed.data.appointmentId);
  if (!appointment) return buildApiError("Appointment not found", 404);

  const subtotal = parsed.data.lineItems.reduce((sum, item) => sum + item.amount, 0);
  const tax = parsed.data.tax ?? 0;
  const discount = parsed.data.discount ?? 0;
  const totalAmount = subtotal + tax - discount;

  const bill = await Bill.create({
    appointmentId: appointment._id,
    patientId: appointment.patientId,
    lineItems: parsed.data.lineItems,
    subtotal,
    tax,
    discount,
    totalAmount,
    paymentStatus: "pending",
    dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
    notes: parsed.data.notes || "",
  });

  appointment.billId = bill._id;
  await appointment.save();

  // Notify patient
  const patient = await Patient.findById(appointment.patientId).lean();
  if (patient) {
    await Notification.create({
      recipientUserId: patient.userId,
      type: "bill_generated",
      title: "Bill Generated",
      message: `A bill of GHS ${totalAmount.toFixed(2)} has been generated for your appointment.`,
      metadata: { billId: bill._id },
    });
  }

  return buildApiSuccess(bill, 201);
}
