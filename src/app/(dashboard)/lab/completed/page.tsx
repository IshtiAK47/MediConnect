import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { LabTest, Patient, Doctor, User } from "@/models";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { FlaskConical, CheckCircle2 } from "lucide-react";

export const metadata = { title: "Completed Lab Tests" };

export default async function LabCompletedPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "lab_technician") redirect("/login");

  await connectDB();
  const completedTests = await LabTest.find({ status: "completed" })
    .sort({ completedAt: -1 })
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Completed Lab Tests</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Archived results and reports</p>
      </div>

      <div className="space-y-4">
        {completedTests.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center text-gray-500">
            No completed lab tests yet
          </div>
        ) : (
          completedTests.map((test: any) => (
            <div key={test._id.toString()} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{test.testName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Patient: {test.patientId?.userId?.firstName} {test.patientId?.userId?.lastName} • Completed {test.completedAt ? formatDate(test.completedAt) : ""}
                    </p>
                  </div>
                </div>
              </div>
              {test.resultSummary && (
                <div className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1">Summary</p>
                  <p className="text-sm text-gray-900 dark:text-white">{test.resultSummary}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
