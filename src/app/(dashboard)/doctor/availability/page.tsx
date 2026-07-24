import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor } from "@/models";
import { redirect } from "next/navigation";
import { AvailabilityForm } from "@/components/features/AvailabilityForm";

export const metadata = { title: "Doctor Availability & Profile Settings" };

export default async function DoctorAvailabilityPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "doctor") redirect("/login");

  await connectDB();
  const doctor = await Doctor.findOne({ userId: session.user.id }).lean();
  if (!doctor) return <div className="p-6 text-center text-gray-500">Doctor profile not found.</div>;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Doctor Availability & Profile</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Manage your working schedule, consultation fees, and profile details
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <AvailabilityForm
          doctorId={doctor._id.toString()}
          initialData={{
            consultationFee: doctor.consultationFee,
            bio: doctor.bio,
            experience: doctor.experience,
            roomNumber: doctor.roomNumber,
            availability: doctor.availability || [],
          }}
        />
      </div>
    </div>
  );
}
