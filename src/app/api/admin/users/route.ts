import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { User, Doctor, Patient } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import bcrypt from "bcryptjs";
import { z } from "zod";

const createUserSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(60),
  lastName: z.string().min(1, "Last name is required").max(60),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["admin", "patient", "doctor", "receptionist", "pharmacist", "lab_technician"]),
  phone: z.string().optional(),
  // Optional doctor details if creating a doctor
  specialization: z.string().optional(),
  department: z.string().optional(),
  licenseNumber: z.string().optional(),
  roomNumber: z.string().optional(),
  consultationFee: z.number().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "admin") {
    return buildApiError("Forbidden: Admin access required", 403);
  }

  await connectDB();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const role = searchParams.get("role");
  const status = searchParams.get("status"); // active | inactive
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "30");
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};

  if (role && role !== "all") {
    query.role = role;
  }

  if (status === "active") {
    query.isActive = true;
  } else if (status === "inactive") {
    query.isActive = false;
  }

  if (q) {
    query.$or = [
      { firstName: { $regex: q, $options: "i" } },
      { lastName: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { phone: { $regex: q, $options: "i" } },
    ];
  }

  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await User.countDocuments(query);

  // System role counts overview
  const [totalUsers, patientsCount, doctorsCount, staffCount] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "patient" }),
    User.countDocuments({ role: "doctor" }),
    User.countDocuments({ role: { $in: ["receptionist", "pharmacist", "lab_technician", "admin"] } }),
  ]);

  return buildApiSuccess({
    users,
    total,
    page,
    limit,
    stats: {
      totalUsers,
      patientsCount,
      doctorsCount,
      staffCount,
    },
  });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "admin") {
    return buildApiError("Forbidden: Admin access required", 403);
  }

  const body = await req.json();
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return buildApiError(parsed.error.issues[0].message, 400);
  }

  await connectDB();

  const existing = await User.findOne({ email: parsed.data.email.toLowerCase() });
  if (existing) {
    return buildApiError("User with this email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const newUser = await User.create({
    firstName: parsed.data.firstName,
    lastName: parsed.data.lastName,
    email: parsed.data.email.toLowerCase(),
    passwordHash,
    role: parsed.data.role,
    phone: parsed.data.phone || "",
    isActive: true,
  });

  // Role specific profile initialization
  if (parsed.data.role === "doctor") {
    await Doctor.create({
      userId: newUser._id,
      specialization: parsed.data.specialization || "General Medicine",
      department: parsed.data.department || "General Outpatient",
      licenseNumber: parsed.data.licenseNumber || `LIC-${Date.now().toString().slice(-6)}`,
      roomNumber: parsed.data.roomNumber || "101",
      consultationFee: parsed.data.consultationFee || 150,
    });
  } else if (parsed.data.role === "patient") {
    await Patient.create({
      userId: newUser._id,
      dateOfBirth: new Date("1995-01-01"),
      gender: "prefer_not_to_say",
      bloodGroup: "",
    });
  }

  return buildApiSuccess({ message: "User account created successfully", user: newUser }, 201);
}
