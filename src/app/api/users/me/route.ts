import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { User, Patient, Doctor } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  firstName: z.string().min(1).max(60).optional(),
  lastName: z.string().min(1).max(60).optional(),
  phone: z.string().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  await connectDB();
  const user = await User.findById(session.user.id).lean();
  if (!user) return buildApiError("User not found", 404);

  let profile = null;
  if (user.role === "patient") {
    profile = await Patient.findOne({ userId: user._id }).lean();
  } else if (user.role === "doctor") {
    profile = await Doctor.findOne({ userId: user._id }).lean();
  }

  return buildApiSuccess({ ...user, profile });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();
  const user = await User.findByIdAndUpdate(
    session.user.id,
    { $set: parsed.data },
    { new: true }
  ).lean();

  return buildApiSuccess(user);
}
