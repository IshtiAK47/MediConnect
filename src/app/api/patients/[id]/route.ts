import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Patient, User } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateSchema = z.object({
  dateOfBirth: z.string().optional(),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  bloodGroup: z.string().optional(),
  address: z.object({
    line1: z.string().optional(),
    line2: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  allergies: z.array(z.string()).optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    relationship: z.string().optional(),
    phone: z.string().optional(),
  }).optional(),
  medicalHistory: z.array(z.object({
    condition: z.string(),
    diagnosedAt: z.string().optional(),
    status: z.enum(["active", "resolved", "monitoring"]).optional(),
    notes: z.string().optional(),
  })).optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  const user = await User.findOne({ _id: id, role: "patient" }).lean();
  if (!user) return buildApiError("Patient not found", 404);

  // Patients can only view their own data
  if (session.user.role === "patient") {
    const myProfile = await Patient.findOne({ userId: session.user.id }).lean();
    if (!myProfile || myProfile.userId.toString() !== id) {
      return buildApiError("Forbidden", 403);
    }
  }

  const profile = await Patient.findOne({ userId: id }).lean();
  return buildApiSuccess({ ...user, profile });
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

  // Patients can only update their own profile
  if (session.user.role === "patient" && session.user.id !== id) {
    const myProfile = await Patient.findOne({ userId: session.user.id });
    if (!myProfile) return buildApiError("Forbidden", 403);
  }

  const updateData: Record<string, unknown> = {};
  if (parsed.data.dateOfBirth) updateData.dateOfBirth = new Date(parsed.data.dateOfBirth);
  if (parsed.data.gender) updateData.gender = parsed.data.gender;
  if (parsed.data.bloodGroup !== undefined) updateData.bloodGroup = parsed.data.bloodGroup;
  if (parsed.data.address) updateData.address = parsed.data.address;
  if (parsed.data.allergies) updateData.allergies = parsed.data.allergies;
  if (parsed.data.emergencyContact) updateData.emergencyContact = parsed.data.emergencyContact;
  if (parsed.data.medicalHistory) updateData.medicalHistory = parsed.data.medicalHistory;

  const updated = await Patient.findOneAndUpdate(
    { userId: id },
    { $set: updateData },
    { new: true }
  ).lean();

  return buildApiSuccess(updated);
}
