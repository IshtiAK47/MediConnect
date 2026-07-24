import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { MedicineInventory } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().optional(),
  genericName: z.string().optional(),
  stockQuantity: z.number().min(0).optional(),
  reorderLevel: z.number().min(0).optional(),
  unitPrice: z.number().min(0).optional(),
  expiryDate: z.string().optional(),
  supplierName: z.string().optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const medicine = await MedicineInventory.findById(id).lean();
  if (!medicine) return buildApiError("Medicine not found", 404);
  return buildApiSuccess(medicine);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (session.user.role !== "pharmacist") return buildApiError("Forbidden", 403);

  const { id } = await params;
  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  const updateData: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.expiryDate) updateData.expiryDate = new Date(parsed.data.expiryDate);

  const medicine = await MedicineInventory.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true }
  ).lean();
  if (!medicine) return buildApiError("Medicine not found", 404);
  return buildApiSuccess(medicine);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (session.user.role !== "pharmacist") return buildApiError("Forbidden", 403);

  const { id } = await params;
  await connectDB();

  await MedicineInventory.findByIdAndUpdate(id, { isActive: false });
  return buildApiSuccess({ message: "Medicine deactivated" });
}
