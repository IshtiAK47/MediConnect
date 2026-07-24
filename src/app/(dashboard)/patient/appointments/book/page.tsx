import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, User } from "@/models";
import { redirect } from "next/navigation";
import { BookAppointmentForm } from "@/components/features/BookAppointmentForm";

export const metadata = { title: "Book Appointment" };

export default async function BookAppointmentPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "patient") redirect("/login");

  await connectDB();
  const doctorUsers = await User.find({ role: "doctor", isActive: true }).lean();
  const userIds = doctorUsers.map((u) => u._id);
  const profiles = await Doctor.find({ userId: { $in: userIds } }).lean();
  const profileMap = Object.fromEntries(profiles.map((p) => [p.userId.toString(), p]));

  const doctors = doctorUsers.map((u) => ({
    userId: u._id.toString(),
    profileId: profileMap[u._id.toString()]?._id.toString() || "",
    name: `Dr. ${u.firstName} ${u.lastName}`,
    specialization: profileMap[u._id.toString()]?.specialization || "",
    consultationFee: profileMap[u._id.toString()]?.consultationFee || 0,
    availability: profileMap[u._id.toString()]?.availability || [],
  }));

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Book an Appointment</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Select a doctor and choose your preferred date and time
        </p>
      </div>
      <BookAppointmentForm doctors={doctors} patientId={session.user.id} />
    </div>
  );
}
