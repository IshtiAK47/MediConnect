import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { MedicineInventory } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1),
  genericName: z.string().optional(),
  sku: z.string().min(1),
  batchNumber: z.string().optional(),
  category: z.string().optional(),
  stockQuantity: z.number().min(0),
  reorderLevel: z.number().min(0).optional(),
  unitPrice: z.number().min(0),
  expiryDate: z.string(),
  supplierName: z.string().optional(),
  description: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  await connectDB();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const lowStock = searchParams.get("lowStock") === "true";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { isActive: true };
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { genericName: { $regex: q, $options: "i" } },
      { sku: { $regex: q, $options: "i" } },
    ];
  }
  if (lowStock) {
    filter.$expr = { $lte: ["$stockQuantity", "$reorderLevel"] };
  }

  const [medicines, total] = await Promise.all([
    MedicineInventory.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    MedicineInventory.countDocuments(filter),
  ]);

  return buildApiSuccess({ medicines, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (session.user.role !== "pharmacist") return buildApiError("Forbidden", 403);

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  const existing = await MedicineInventory.findOne({ sku: parsed.data.sku });
  if (existing) return buildApiError("SKU already exists", 409);

  const medicine = await MedicineInventory.create({
    ...parsed.data,
    expiryDate: new Date(parsed.data.expiryDate),
  });

  return buildApiSuccess(medicine, 201);
}
