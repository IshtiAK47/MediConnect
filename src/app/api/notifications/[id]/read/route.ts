import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  const { id } = await params;
  await connectDB();

  await Notification.findOneAndUpdate(
    { _id: id, recipientUserId: session.user.id },
    { isRead: true }
  );

  return buildApiSuccess({ message: "Marked as read" });
}
