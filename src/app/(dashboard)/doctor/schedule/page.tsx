import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, Appointment, User } from "@/models";
import { redirect } from "next/navigation";
import { formatDate, formatTime } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { Calendar, Clock } from "lucide-react";
import { DoctorAppointmentActions } from "@/components/features/DoctorAppointmentActions";

export const metadata = { title: "My Schedule" };

export default async function DoctorSchedulePage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "doctor") redirect("/login");

  await connectDB();
  const doctor = await Doctor.findOne({ userId: session.user.id }).lean();
  if (!doctor) return <div className="p-6">Doctor profile not found.</div>;

  const appointments = await Appointment.find({
    doctorId: doctor._id,
    scheduledStart: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    status: { $nin: ["cancelled", "no_show"] },
  })
    .sort({ scheduledStart: 1 })
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .lean();

  const grouped: Record<string, typeof appointments> = {};
  for (const appt of appointments) {
    const day = formatDate(appt.scheduledStart, "yyyy-MM-dd");
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(appt);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Schedule</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Upcoming appointments (next 7 days)</p>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center">
          <Calendar className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No upcoming appointments</p>
        </div>
      ) : (
        Object.entries(grouped).map(([day, appts]) => (
          <div key={day} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {formatDate(new Date(day), "EEEE, MMMM d, yyyy")}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">{appts.length} appointment{appts.length !== 1 ? "s" : ""}</p>
            </div>
            <div className="divide-y divide-gray-50 dark:divide-gray-700">
              {appts.map((appt: any) => (
                <div key={appt._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <div className="text-center w-16 flex-shrink-0">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{formatTime(appt.scheduledStart)}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{formatTime(appt.scheduledEnd)}</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
                  <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 dark:text-blue-400 font-bold text-sm">
                      {appt.patientId?.userId?.firstName?.charAt(0)}{appt.patientId?.userId?.lastName?.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {appt.patientId?.userId?.firstName} {appt.patientId?.userId?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{appt.reasonForVisit || "General consultation"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                      {capitalizeFirst(appt.status)}
                    </span>
                    <DoctorAppointmentActions
                      appointmentId={appt._id.toString()}
                      currentStatus={appt.status}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
