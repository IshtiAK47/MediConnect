import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Notification } from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";

export async function PATCH() {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  await connectDB();
  await Notification.updateMany(
    { recipientUserId: session.user.id, isRead: false },
    { isRead: true }
  );

  return buildApiSuccess({ message: "All notifications marked as read" });
}
