import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { LabTest, Patient, Doctor, User } from "@/models";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { FlaskConical } from "lucide-react";
import { UploadLabResultModal } from "@/components/features/UploadLabResultModal";

export const metadata = { title: "Pending Lab Requests" };

export default async function LabRequestsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "lab_technician") redirect("/login");

  await connectDB();
  const labTests = await LabTest.find({ status: { $ne: "completed" } })
    .sort({ createdAt: -1 })
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pending Lab Requests</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Collect samples and upload test results</p>
      </div>

      <div className="space-y-4">
        {labTests.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center text-gray-500">
            No pending lab requests
          </div>
        ) : (
          labTests.map((test: any) => (
            <div key={test._id.toString()} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                    <FlaskConical className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">{test.testName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Patient: {test.patientId?.userId?.firstName} {test.patientId?.userId?.lastName} • Dr. {test.doctorId?.userId?.firstName} {test.doctorId?.userId?.lastName}
                    </p>
                    {test.instructions && (
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">Instructions: {test.instructions}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[test.status]}`}>
                    {capitalizeFirst(test.status.replace(/_/g, " "))}
                  </span>
                  <UploadLabResultModal labTestId={test._id.toString()} testName={test.testName} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
