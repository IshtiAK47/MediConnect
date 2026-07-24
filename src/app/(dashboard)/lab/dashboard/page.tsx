import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { LabTest } from "@/models";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FlaskConical, Clock, CheckCircle2, ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";

export const metadata = { title: "Lab Technician Dashboard" };

export default async function LabDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "lab_technician") redirect("/login");

  await connectDB();

  const [pendingTests, inProgressTests, completedTests] = await Promise.all([
    LabTest.find({ status: { $in: ["requested", "sample_collected"] } })
      .sort({ createdAt: -1 })
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
      .lean(),
    LabTest.countDocuments({ status: "in_progress" }),
    LabTest.countDocuments({ status: "completed" }),
  ]);

  const stats = [
    { label: "Pending Tests", value: pendingTests.length, icon: Clock, color: "bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400" },
    { label: "In Progress", value: inProgressTests, icon: FlaskConical, color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" },
    { label: "Completed Tests", value: completedTests, icon: CheckCircle2, color: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Laboratory Desk 👋</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Manage lab sample processing and result entry
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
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

      {/* Pending Lab Requests */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Pending Laboratory Requests</h3>
          <Link href="/lab/requests" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
            All requests
          </Link>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {pendingTests.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No pending lab requests</div>
          ) : (
            pendingTests.map((test: any) => (
              <div key={test._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center flex-shrink-0">
                  <FlaskConical className="w-5 h-5 text-orange-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{test.testName}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Patient: {test.patientId?.userId?.firstName} {test.patientId?.userId?.lastName} • Dr. {test.doctorId?.userId?.firstName} {test.doctorId?.userId?.lastName}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[test.status]}`}>
                    {capitalizeFirst(test.status.replace(/_/g, " "))}
                  </span>
                  <Link
                    href="/lab/requests"
                    className="px-3 py-1.5 gradient-primary text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Process
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
