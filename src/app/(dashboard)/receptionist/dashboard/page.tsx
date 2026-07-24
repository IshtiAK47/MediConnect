import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Appointment, Patient, User, Bill, Doctor } from "@/models";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Calendar, Users, DollarSign, Plus, Clock, CheckCircle2, UserPlus } from "lucide-react";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";

export const metadata = { title: "Receptionist Dashboard" };

export default async function ReceptionistDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "receptionist") redirect("/login");

  await connectDB();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [todayAppointments, totalPatients, pendingBills, doctors] = await Promise.all([
    Appointment.find({ scheduledStart: { $gte: today, $lt: tomorrow } })
      .sort({ scheduledStart: 1 })
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
      .lean(),
    User.countDocuments({ role: "patient", isActive: true }),
    Bill.countDocuments({ paymentStatus: "pending" }),
    User.find({ role: "doctor", isActive: true }).lean(),
  ]);

  const stats = [
    { label: "Today's Appointments", value: todayAppointments.length, icon: Calendar, color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" },
    { label: "Total Patients", value: totalPatients, icon: Users, color: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400" },
    { label: "Pending Bills", value: pendingBills, icon: DollarSign, color: "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400" },
    { label: "Active Doctors", value: doctors.length, icon: CheckCircle2, color: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Reception Desk Overview 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Manage patient check-ins, appointments, and billing
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/receptionist/patients/register"
            className="px-4 py-2 text-sm font-semibold text-white gradient-primary rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            Register Patient
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700">
            <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Today's Schedule */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Today's Patient Schedule</h3>
          <Link href="/receptionist/appointments" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
            All appointments
          </Link>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {todayAppointments.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No appointments scheduled for today</div>
          ) : (
            todayAppointments.map((appt: any) => (
              <div key={appt._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="text-center w-16 flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{formatTime(appt.scheduledStart)}</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Patient: {appt.patientId?.userId?.firstName} {appt.patientId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Doctor: Dr. {appt.doctorId?.userId?.firstName} {appt.doctorId?.userId?.lastName}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                  {capitalizeFirst(appt.status.replace(/_/g, " "))}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
