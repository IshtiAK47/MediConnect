import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Prescription, Patient } from "@/models";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { Pill, Clock } from "lucide-react";

export const metadata = { title: "My Prescriptions" };

export default async function PatientPrescriptionsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "patient") redirect("/login");

  await connectDB();
  const patient = await Patient.findOne({ userId: session.user.id }).lean();
  if (!patient) return <div className="p-6">Patient profile not found.</div>;

  const prescriptions = await Prescription.find({ patientId: patient._id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Prescriptions</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Your prescription history from all visits</p>
      </div>

      <div className="space-y-4">
        {prescriptions.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center">
            <Pill className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No prescriptions yet</p>
          </div>
        ) : (
          prescriptions.map((rx: any) => (
            <div key={rx._id.toString()} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center">
                    <Pill className="w-5 h-5 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Prescription • {formatDate(rx.createdAt)}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {rx.items.length} medicine{rx.items.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[rx.status]}`}>
                  {capitalizeFirst(rx.status.replace(/_/g, " "))}
                </span>
              </div>

              {rx.diagnosisNotes && (
                <div className="px-5 py-3 bg-blue-50/50 dark:bg-blue-900/10">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    <span className="font-semibold">Diagnosis: </span>{rx.diagnosisNotes}
                  </p>
                </div>
              )}

              <div className="px-5 py-4 space-y-2">
                {rx.items.map((item: any, i: number) => (
                  <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                      <Pill className="w-4 h-4 text-purple-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">{item.medicineName}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {item.dosage} • {item.frequency} • {item.durationDays} days
                      </p>
                      {item.instructions && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{item.instructions}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-gray-900 dark:text-white">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              {rx.advice && (
                <div className="px-5 pb-4">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    <span className="font-semibold">Doctor's advice: </span>{rx.advice}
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
