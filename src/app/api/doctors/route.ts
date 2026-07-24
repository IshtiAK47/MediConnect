import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, User } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  await connectDB();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const specialization = searchParams.get("specialization");

  const userFilter: Record<string, unknown> = { role: "doctor", isActive: true };
  if (q) {
    userFilter.$or = [
      { firstName: { $regex: q, $options: "i" } },
      { lastName: { $regex: q, $options: "i" } },
    ];
  }

  const users = await User.find(userFilter).lean();
  const userIds = users.map((u) => u._id);

  const doctorFilter: Record<string, unknown> = { userId: { $in: userIds } };
  if (specialization) {
    doctorFilter.specialization = { $regex: specialization, $options: "i" };
  }

  const profiles = await Doctor.find(doctorFilter).lean();
  const profileMap = Object.fromEntries(profiles.map((p) => [p.userId.toString(), p]));

  const doctors = users
    .map((u) => ({ ...u, profile: profileMap[u._id.toString()] || null }))
    .filter((d) => d.profile !== null);

  return buildApiSuccess({ doctors });
}
