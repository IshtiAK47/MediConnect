import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { User, Patient, Doctor, MedicineInventory, Appointment } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");

  if (!q || q.trim().length < 2) {
    return buildApiSuccess({ results: [] });
  }

  await connectDB();
  const regex = { $regex: q, $options: "i" };

  const [patients, doctors, medicines] = await Promise.all([
    session.user.role !== "patient"
      ? User.find({ role: "patient", $or: [{ firstName: regex }, { lastName: regex }, { email: regex }] })
          .limit(5)
          .lean()
      : [],
    User.find({ role: "doctor", $or: [{ firstName: regex }, { lastName: regex }] })
      .limit(5)
      .lean(),
    ["pharmacist", "doctor"].includes(session.user.role)
      ? MedicineInventory.find({ $or: [{ name: regex }, { genericName: regex }, { sku: regex }] })
          .limit(5)
          .lean()
      : [],
  ]);

  const results = [
    ...patients.map((p) => ({
      type: "patient",
      id: p._id,
      label: `${p.firstName} ${p.lastName}`,
      sub: p.email,
      href: `/receptionist/patients`,
    })),
    ...doctors.map((d) => ({
      type: "doctor",
      id: d._id,
      label: `Dr. ${d.firstName} ${d.lastName}`,
      sub: "Doctor",
      href: `/doctor/dashboard`,
    })),
    ...medicines.map((m) => ({
      type: "medicine",
      id: m._id,
      label: m.name,
      sub: `SKU: ${m.sku} | Stock: ${m.stockQuantity}`,
      href: `/pharmacist/inventory`,
    })),
  ];

  return buildApiSuccess({ results });
}
