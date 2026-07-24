import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, Appointment, Prescription, LabTest, User, Patient } from "@/models";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Calendar, Users, FileText, FlaskConical, ChevronRight, Clock, Activity } from "lucide-react";
import { formatDate, formatTime } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";

export const metadata = { title: "Doctor Dashboard" };

async function getDoctorData(userId: string) {
  await connectDB();
  const doctor = await Doctor.findOne({ userId }).lean();
  if (!doctor) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [todayAppointments, pendingPrescriptions, pendingLabTests, totalPatients] =
    await Promise.all([
      Appointment.find({
        doctorId: doctor._id,
        scheduledStart: { $gte: today, $lt: tomorrow },
        status: { $nin: ["cancelled", "no_show"] },
      })
        .sort({ scheduledStart: 1 })
        .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
        .lean(),
      Prescription.countDocuments({ doctorId: doctor._id, status: "routed_to_pharmacy" }),
      LabTest.countDocuments({ doctorId: doctor._id, status: "completed", "notified.doctor": false }),
      Appointment.distinct("patientId", { doctorId: doctor._id }),
    ]);

  return { doctor, todayAppointments, pendingPrescriptions, pendingLabTests, totalPatients: totalPatients.length };
}

export default async function DoctorDashboard() {
  const session = await auth();
  if (!session?.user || session.user.role !== "doctor") redirect("/login");

  const data = await getDoctorData(session.user.id);
  if (!data) {
    return <div className="p-6 text-center text-gray-500">Doctor profile not found. Please contact admin.</div>;
  }

  const { doctor, todayAppointments, pendingPrescriptions, pendingLabTests, totalPatients } = data;

  const stats = [
    { label: "Today's Appointments", value: todayAppointments.length, icon: Calendar, color: "blue", href: "/doctor/schedule" },
    { label: "Total Patients", value: totalPatients, icon: Users, color: "green", href: "/doctor/patients" },
    { label: "Pending Prescriptions", value: pendingPrescriptions, icon: FileText, color: "purple", href: "/doctor/prescriptions/new" },
    { label: "New Lab Reports", value: pendingLabTests, icon: FlaskConical, color: "orange", href: "/doctor/lab-requests" },
  ];

  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400",
    green: "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400",
    purple: "bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400",
    orange: "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Good day, Dr. {session.user.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            {doctor.specialization} • {doctor.department}
          </p>
        </div>
        <Link
          href="/doctor/prescriptions/new"
          className="px-4 py-2 text-sm font-semibold text-white gradient-primary rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <FileText className="w-4 h-4" />
          Write Prescription
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all hover:-translate-y-0.5"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colorMap[stat.color]}`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Today's appointments */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Today's Schedule</h3>
          <Link href="/doctor/schedule" className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
            Full schedule <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {todayAppointments.length === 0 ? (
            <div className="p-8 text-center">
              <Calendar className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-500 dark:text-gray-400">No appointments today</p>
            </div>
          ) : (
            todayAppointments.map((appt: any) => (
              <div key={appt._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                  <span className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                    {appt.patientId?.userId?.firstName?.charAt(0)}{appt.patientId?.userId?.lastName?.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {appt.patientId?.userId?.firstName} {appt.patientId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatTime(appt.scheduledStart)} — {formatTime(appt.scheduledEnd)}
                  </p>
                  {appt.reasonForVisit && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">"{appt.reasonForVisit}"</p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                    {capitalizeFirst(appt.status)}
                  </span>
                  <Link
                    href={`/doctor/patients`}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Doctor info */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center">
            <span className="text-xl font-bold">{session.user.name?.charAt(0)}</span>
          </div>
          <div>
            <h3 className="font-bold text-lg">{session.user.name}</h3>
            <p className="text-blue-100 text-sm">{doctor.specialization} • {doctor.experience} years exp.</p>
            <p className="text-blue-200 text-xs mt-1">License: {doctor.licenseNumber} • Room: {doctor.roomNumber}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-white/20">
          <div className="text-center">
            <p className="text-2xl font-bold">{totalPatients}</p>
            <p className="text-blue-100 text-xs">Total Patients</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{doctor.consultationFee}</p>
            <p className="text-blue-100 text-xs">Fee (BDT / ৳)</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{todayAppointments.length}</p>
            <p className="text-blue-100 text-xs">Today</p>
          </div>
        </div>
      </div>
    </div>
  );
}
