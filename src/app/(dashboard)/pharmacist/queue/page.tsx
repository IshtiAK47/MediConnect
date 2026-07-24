import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Prescription, Patient, Doctor, User } from "@/models";
import { redirect } from "next/navigation";
import { formatDate } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { Pill } from "lucide-react";
import { DispensePrescriptionButton } from "@/components/features/DispensePrescriptionButton";

export const metadata = { title: "Prescription Queue" };

export default async function PharmacistQueuePage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "pharmacist") redirect("/login");

  await connectDB();
  const prescriptions = await Prescription.find({ status: { $in: ["routed_to_pharmacy", "dispensed"] } })
    .sort({ createdAt: -1 })
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Prescription Queue</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Review prescriptions and dispense medications to patients</p>
      </div>

      <div className="space-y-4">
        {prescriptions.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center text-gray-500">
            No prescriptions in queue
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
                      Patient: {rx.patientId?.userId?.firstName} {rx.patientId?.userId?.lastName}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Prescribed by Dr. {rx.doctorId?.userId?.firstName} {rx.doctorId?.userId?.lastName} • {formatDate(rx.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[rx.status]}`}>
                    {capitalizeFirst(rx.status.replace(/_/g, " "))}
                  </span>
                  {rx.status === "routed_to_pharmacy" && (
                    <DispensePrescriptionButton prescriptionId={rx._id.toString()} />
                  )}
                </div>
              </div>

              <div className="p-5 space-y-2">
                {rx.items.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-sm">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{item.medicineName}</p>
                      <p className="text-xs text-gray-500">{item.dosage} • {item.frequency} • {item.durationDays} days</p>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white">Qty: {item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
