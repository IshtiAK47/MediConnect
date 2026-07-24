import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Patient, User } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";
import bcrypt from "bcryptjs";

const registerSchema = z.object({
  firstName: z.string().min(1).max(60),
  lastName: z.string().min(1).max(60),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().optional(),
  dateOfBirth: z.string(),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  bloodGroup: z.string().optional(),
  address: z
    .object({
      line1: z.string().optional(),
      city: z.string().optional(),
      country: z.string().optional(),
    })
    .optional(),
  allergies: z.array(z.string()).optional(),
  emergencyContact: z
    .object({
      name: z.string().optional(),
      relationship: z.string().optional(),
      phone: z.string().optional(),
    })
    .optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);
  if (!["doctor", "receptionist"].includes(session.user.role)) {
    return buildApiError("Forbidden", 403);
  }

  await connectDB();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const skip = (page - 1) * limit;

  const userFilter: Record<string, unknown> = q
    ? {
        role: "patient",
        $or: [
          { firstName: { $regex: q, $options: "i" } },
          { lastName: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } },
          { phone: { $regex: q, $options: "i" } },
        ],
      }
    : { role: "patient" };

  const users = await User.find(userFilter).skip(skip).limit(limit).lean();
  const total = await User.countDocuments(userFilter);

  const userIds = users.map((u) => u._id);
  const profiles = await Patient.find({ userId: { $in: userIds } }).lean();
  const profileMap = Object.fromEntries(profiles.map((p) => [p.userId.toString(), p]));

  const patients = users.map((u) => ({
    ...u,
    profile: profileMap[u._id.toString()] || null,
  }));

  return buildApiSuccess({ patients, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  
  // If logged in, only receptionist can register patients
  if (session && session.user?.role !== "receptionist") {
    return buildApiError("Forbidden", 403);
  }

  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return buildApiError(parsed.error.issues[0].message, 400);

  await connectDB();

  const existing = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (existing) return buildApiError("Email already registered", 409);

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await User.create({
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    email: parsed.data.email.toLowerCase(),
    passwordHash,
    role: "patient",
    phone: parsed.data.phone || "",
  });

  await Patient.create({
    userId: user._id,
    dateOfBirth: new Date(parsed.data.dateOfBirth),
    gender: parsed.data.gender || "prefer_not_to_say",
    bloodGroup: parsed.data.bloodGroup || "",
    address: parsed.data.address || {},
    allergies: parsed.data.allergies || [],
    emergencyContact: parsed.data.emergencyContact || {},
  });

  return buildApiSuccess({ message: "Patient registered successfully", userId: user._id }, 201);
}
