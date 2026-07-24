import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Appointment, Patient, Doctor, User } from "@/models";
import { redirect } from "next/navigation";
import Link from "next/link";
import { formatDate, formatTime } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { Calendar, Plus, Clock, User as UserIcon } from "lucide-react";
import { AppointmentActions } from "@/components/features/AppointmentActions";

export const metadata = { title: "My Appointments" };

export default async function PatientAppointmentsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "patient") redirect("/login");

  await connectDB();
  const patient = await Patient.findOne({ userId: session.user.id }).lean();
  if (!patient) return <div className="p-6">Patient profile not found.</div>;

  const appointments = await Appointment.find({ patientId: patient._id })
    .sort({ scheduledStart: -1 })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .lean();

  const upcoming = appointments.filter((a: any) =>
    ["pending", "confirmed"].includes(a.status) && new Date(a.scheduledStart) >= new Date()
  );
  const past = appointments.filter((a: any) =>
    !["pending", "confirmed"].includes(a.status) || new Date(a.scheduledStart) < new Date()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Appointments</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your appointments</p>
        </div>
        <Link
          href="/patient/appointments/book"
          className="px-4 py-2 text-sm font-semibold text-white gradient-primary rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Book Appointment
        </Link>
      </div>

      {/* Upcoming */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Upcoming ({upcoming.length})</h2>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {upcoming.length === 0 ? (
            <div className="p-8 text-center">
              <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400 text-sm">No upcoming appointments</p>
              <Link href="/patient/appointments/book" className="text-blue-600 dark:text-blue-400 text-sm hover:underline mt-2 inline-block">
                Book your first appointment
              </Link>
            </div>
          ) : (
            upcoming.map((appt: any) => (
              <div key={appt._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                    Dr. {appt.doctorId?.userId?.firstName} {appt.doctorId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{appt.doctorId?.specialization}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs flex items-center gap-1 text-gray-600 dark:text-gray-400">
                      <Clock className="w-3 h-3" />
                      {formatDate(appt.scheduledStart, "EEE, MMM d")} at {formatTime(appt.scheduledStart)}
                    </span>
                  </div>
                  {appt.reasonForVisit && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">"{appt.reasonForVisit}"</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                    {capitalizeFirst(appt.status)}
                  </span>
                  <AppointmentActions
                    appointmentId={appt._id.toString()}
                    status={appt.status}
                    role="patient"
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Past */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Past Appointments ({past.length})</h2>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {past.length === 0 ? (
            <div className="p-6 text-center text-gray-500 text-sm">No past appointments</div>
          ) : (
            past.slice(0, 10).map((appt: any) => (
              <div key={appt._id.toString()} className="flex items-center gap-4 px-5 py-4 opacity-80 hover:opacity-100 transition-opacity">
                <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                    Dr. {appt.doctorId?.userId?.firstName} {appt.doctorId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(appt.scheduledStart, "EEE, MMM d, yyyy")} at {formatTime(appt.scheduledStart)}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                  {capitalizeFirst(appt.status)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
