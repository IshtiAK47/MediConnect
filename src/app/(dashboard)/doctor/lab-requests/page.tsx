import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, LabTest, Patient, Appointment, User } from "@/models";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { FlaskConical, Plus } from "lucide-react";
import { RequestLabTestModal } from "@/components/features/RequestLabTestModal";

export const metadata = { title: "Lab Requests" };

export default async function DoctorLabRequestsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "doctor") redirect("/login");

  await connectDB();
  const doctor = await Doctor.findOne({ userId: session.user.id }).lean();
  if (!doctor) return <div className="p-6">Doctor profile not found.</div>;

  const labTests = await LabTest.find({ doctorId: doctor._id })
    .sort({ createdAt: -1 })
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .lean();

  const appointments = await Appointment.find({
    doctorId: doctor._id,
    status: { $in: ["in_consultation", "completed", "checked_in"] },
  })
    .sort({ scheduledStart: -1 })
    .limit(20)
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Lab Test Requests</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Request and track lab tests for your patients</p>
        </div>
        <RequestLabTestModal
          appointments={appointments.map((a: any) => ({
            id: a._id.toString(),
            patientName: `${a.patientId?.userId?.firstName} ${a.patientId?.userId?.lastName}`,
          }))}
        />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {labTests.length === 0 ? (
            <div className="p-12 text-center">
              <FlaskConical className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No lab test requests yet</p>
            </div>
          ) : (
            labTests.map((test: any) => (
              <div key={test._id.toString()} className="p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                      <FlaskConical className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{test.testName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Patient: {test.patientId?.userId?.firstName} {test.patientId?.userId?.lastName} • {formatDate(test.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[test.status]}`}>
                    {capitalizeFirst(test.status.replace(/_/g, " "))}
                  </span>
                </div>

                {test.status === "completed" && test.resultSummary && (
                  <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl">
                    <p className="text-xs font-semibold text-green-700 dark:text-green-400 mb-1">Result Summary</p>
                    <p className="text-sm text-gray-800 dark:text-gray-200">{test.resultSummary}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
