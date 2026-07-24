import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { z } from "zod";

const updateUserSchema = z.object({
  firstName: z.string().min(1).max(60).optional(),
  lastName: z.string().min(1).max(60).optional(),
  phone: z.string().optional(),
  role: z.enum(["admin", "patient", "doctor", "receptionist", "pharmacist", "lab_technician"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "admin") {
    return buildApiError("Forbidden: Admin access required", 403);
  }

  const { id } = await params;
  const body = await req.json();
  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return buildApiError(parsed.error.issues[0].message, 400);
  }

  await connectDB();

  // Prevent admin from deactivating themselves
  if (id === session.user.id && parsed.data.isActive === false) {
    return buildApiError("You cannot deactivate your own admin account", 400);
  }

  const updatedUser = await User.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true }
  ).lean();

  if (!updatedUser) {
    return buildApiError("User not found", 404);
  }

  return buildApiSuccess({ message: "User updated successfully", user: updatedUser });
}
