import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { LabTest, Patient } from "@/models";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { FlaskConical, ExternalLink } from "lucide-react";

export const metadata = { title: "Lab Reports" };

export default async function PatientReportsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "patient") redirect("/login");

  await connectDB();
  const patient = await Patient.findOne({ userId: session.user.id }).lean();
  if (!patient) return <div className="p-6">Patient profile not found.</div>;

  const labTests = await LabTest.find({ patientId: patient._id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Lab Reports</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">All your laboratory test results</p>
      </div>

      <div className="space-y-4">
        {labTests.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center">
            <FlaskConical className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No lab tests yet</p>
          </div>
        ) : (
          labTests.map((test: any) => (
            <div key={test._id.toString()} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    test.status === "completed" ? "bg-green-50 dark:bg-green-900/20" : "bg-orange-50 dark:bg-orange-900/20"
                  }`}>
                    <FlaskConical className={`w-5 h-5 ${
                      test.status === "completed" ? "text-green-500" : "text-orange-500"
                    }`} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{test.testName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Requested {formatDate(test.createdAt)}</p>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[test.status]}`}>
                  {capitalizeFirst(test.status.replace(/_/g, " "))}
                </span>
              </div>

              {test.status === "completed" && (
                <div className="px-5 py-4 space-y-3">
                  {test.resultSummary && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl">
                      <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-1">Result Summary</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{test.resultSummary}</p>
                    </div>
                  )}
                  {Object.keys(test.resultValues || {}).length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {Object.entries(test.resultValues).map(([key, val]) => (
                        <div key={key} className="p-2.5 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                          <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{key}</p>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{String(val)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {test.reportFileUrl && (
                    <a
                      href={test.reportFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Full Report
                    </a>
                  )}
                  {test.completedAt && (
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      Completed: {formatDate(test.completedAt)}
                    </p>
                  )}
                </div>
              )}

              {test.status !== "completed" && (
                <div className="px-5 py-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {test.instructions || "Results will appear here once the lab processes your sample."}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
