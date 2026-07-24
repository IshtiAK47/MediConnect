import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Appointment, Patient, Doctor, User } from "@/models";
import { redirect } from "next/navigation";
import { formatDate, formatTime } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { Calendar, Search } from "lucide-react";
import { DoctorAppointmentActions } from "@/components/features/DoctorAppointmentActions";

export const metadata = { title: "All Appointments" };

export default async function ReceptionistAppointmentsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "receptionist") redirect("/login");

  await connectDB();
  const appointments = await Appointment.find({})
    .sort({ scheduledStart: -1 })
    .limit(50)
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">All Hospital Appointments</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage and update status for all appointment bookings</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {appointments.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No appointments found</div>
          ) : (
            appointments.map((appt: any) => (
              <div key={appt._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Patient: {appt.patientId?.userId?.firstName} {appt.patientId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Dr. {appt.doctorId?.userId?.firstName} {appt.doctorId?.userId?.lastName} • {formatDate(appt.scheduledStart, "MMM d, yyyy 'at' h:mm a")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                    {capitalizeFirst(appt.status.replace(/_/g, " "))}
                  </span>
                  <DoctorAppointmentActions appointmentId={appt._id.toString()} currentStatus={appt.status} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
