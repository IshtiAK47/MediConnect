import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Patient, Appointment, Prescription, Bill, LabTest, Doctor, User } from "@/models";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Calendar, Pill, FileText, DollarSign, ChevronRight,
  Activity, Clock, CheckCircle2, AlertCircle
} from "lucide-react";
import { formatDate, formatCurrency, formatRelativeTime, calculateAge } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";

export const metadata = { title: "Patient Dashboard" };

async function getPatientData(userId: string) {
  await connectDB();

  const patient = await Patient.findOne({ userId }).lean();
  if (!patient) return null;

  const [upcomingAppointments, recentPrescriptions, pendingBills, pendingLabTests] =
    await Promise.all([
      Appointment.find({
        patientId: patient._id,
        status: { $in: ["pending", "confirmed"] },
        scheduledStart: { $gte: new Date() },
      })
        .sort({ scheduledStart: 1 })
        .limit(3)
        .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
        .lean(),
      Prescription.find({ patientId: patient._id })
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),
      Bill.find({ patientId: patient._id, paymentStatus: "pending" })
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),
      LabTest.find({ patientId: patient._id, status: { $ne: "completed" } })
        .sort({ createdAt: -1 })
        .limit(3)
        .lean(),
    ]);

  return { patient, upcomingAppointments, recentPrescriptions, pendingBills, pendingLabTests };
}

export default async function PatientDashboard() {
  const session = await auth();
  if (!session?.user || session.user.role !== "patient") redirect("/login");

  const data = await getPatientData(session.user.id);
  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">Patient profile not found. Please contact reception.</p>
        </div>
      </div>
    );
  }

  const { patient, upcomingAppointments, recentPrescriptions, pendingBills, pendingLabTests } = data;
  const totalPending = pendingBills.reduce((sum, b) => sum + b.totalAmount, 0);

  const statCards = [
    {
      label: "Upcoming Appointments",
      value: upcomingAppointments.length,
      icon: Calendar,
      color: "from-blue-500 to-blue-600",
      href: "/patient/appointments",
      bg: "bg-blue-50 dark:bg-blue-900/20",
      text: "text-blue-600 dark:text-blue-400",
    },
    {
      label: "Active Prescriptions",
      value: recentPrescriptions.filter((p) => p.status !== "dispensed").length,
      icon: Pill,
      color: "from-purple-500 to-purple-600",
      href: "/patient/prescriptions",
      bg: "bg-purple-50 dark:bg-purple-900/20",
      text: "text-purple-600 dark:text-purple-400",
    },
    {
      label: "Pending Lab Tests",
      value: pendingLabTests.length,
      icon: Activity,
      color: "from-orange-500 to-orange-600",
      href: "/patient/reports",
      bg: "bg-orange-50 dark:bg-orange-900/20",
      text: "text-orange-600 dark:text-orange-400",
    },
    {
      label: "Pending Bills",
      value: formatCurrency(totalPending),
      icon: DollarSign,
      color: "from-green-500 to-green-600",
      href: "/patient/bills",
      bg: "bg-green-50 dark:bg-green-900/20",
      text: "text-green-600 dark:text-green-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Good day, {session.user.name?.split(" ")[0]}! 👋
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Here's your health summary for today
          </p>
        </div>
        <Link
          href="/patient/appointments/book"
          className="px-4 py-2 text-sm font-semibold text-white gradient-primary rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Calendar className="w-4 h-4" />
          Book Appointment
        </Link>
      </div>

      {/* Patient profile card */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold">
              {session.user.name?.charAt(0)}{session.user.name?.split(" ")[1]?.charAt(0)}
            </span>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{session.user.name}</h2>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-blue-100">
              <span>Age: {calculateAge(patient.dateOfBirth)}</span>
              <span>Blood: {patient.bloodGroup || "Unknown"}</span>
              <span>Gender: {capitalizeFirst(patient.gender)}</span>
            </div>
            {patient.allergies.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2">
                <AlertCircle className="w-3.5 h-3.5 text-yellow-300" />
                <span className="text-xs text-yellow-200">Allergies: {patient.allergies.join(", ")}</span>
              </div>
            )}
          </div>
          <Link
            href="/patient/profile"
            className="px-3 py-1.5 text-xs font-medium bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
          >
            View Profile
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all hover:-translate-y-0.5 group"
          >
            <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-3`}>
              <card.icon className={`w-5 h-5 ${card.text}`} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Upcoming Appointments</h3>
            <Link href="/patient/appointments" className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-700">
            {upcomingAppointments.length === 0 ? (
              <div className="p-6 text-center">
                <Calendar className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">No upcoming appointments</p>
                <Link href="/patient/appointments/book" className="text-xs text-blue-600 dark:text-blue-400 hover:underline mt-1 block">
                  Book one now
                </Link>
              </div>
            ) : (
              upcomingAppointments.map((appt: any) => (
                <div key={appt._id.toString()} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Dr. {appt.doctorId?.userId?.firstName} {appt.doctorId?.userId?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(appt.scheduledStart, "EEE, MMM d 'at' h:mm a")}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[appt.status]}`}>
                    {capitalizeFirst(appt.status)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Prescriptions */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Recent Prescriptions</h3>
            <Link href="/patient/prescriptions" className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-gray-50 dark:divide-gray-700">
            {recentPrescriptions.length === 0 ? (
              <div className="p-6 text-center">
                <Pill className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                <p className="text-sm text-gray-500 dark:text-gray-400">No prescriptions yet</p>
              </div>
            ) : (
              recentPrescriptions.map((rx: any) => (
                <div key={rx._id.toString()} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center flex-shrink-0">
                    <Pill className="w-5 h-5 text-purple-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {rx.items.length} medicine{rx.items.length !== 1 ? "s" : ""} prescribed
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(rx.createdAt)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[rx.status]}`}>
                    {capitalizeFirst(rx.status.replace(/_/g, " "))}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Medical History */}
      {patient.medicalHistory.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700">
            <h3 className="font-semibold text-gray-900 dark:text-white">Medical History</h3>
          </div>
          <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {patient.medicalHistory.map((h: any, i: number) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl"
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  h.status === "active" ? "bg-red-500" :
                  h.status === "monitoring" ? "bg-yellow-500" : "bg-green-500"
                }`} />
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{h.condition}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{h.status} • {h.diagnosedAt ? formatDate(h.diagnosedAt) : "Unknown date"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
