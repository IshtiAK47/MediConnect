import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, User } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const availabilitySchema = z.object({
  availability: z.array(
    z.object({
      dayOfWeek: z.number().min(0).max(6),
      startTime: z.string(),
      endTime: z.string(),
      maxAppointments: z.number().min(1).optional(),
    })
  ),
  consultationFee: z.number().min(0).optional(),
  bio: z.string().optional(),
  qualifications: z.array(z.string()).optional(),
  experience: z.number().min(0).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  // id can be userId or doctorId
  let profile = await Doctor.findById(id).lean();
  if (!profile) {
    profile = await Doctor.findOne({ userId: id }).lean();
  }
  if (!profile) return buildApiError("Doctor not found", 404);

  const user = await User.findById(profile.userId).lean();
  return buildApiSuccess({ ...user, profile });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (session.user.role !== "doctor") return buildApiError("Forbidden", 403);

  const { id } = await params;
  const body = await req.json();
  const parsed = availabilitySchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  // Doctors can only edit their own profile
  const myProfile = await Doctor.findOne({ userId: session.user.id });
  if (!myProfile || myProfile._id.toString() !== id && myProfile.userId.toString() !== id) {
    return buildApiError("Forbidden", 403);
  }

  const updated = await Doctor.findByIdAndUpdate(
    myProfile._id,
    { $set: parsed.data },
    { new: true }
  ).lean();

  return buildApiSuccess(updated);
}
