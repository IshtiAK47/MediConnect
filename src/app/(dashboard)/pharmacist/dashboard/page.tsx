import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Prescription, MedicineInventory } from "@/models";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Pill, ClipboardList, Package, AlertTriangle, ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";

export const metadata = { title: "Pharmacist Dashboard" };

export default async function PharmacistDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "pharmacist") redirect("/login");

  await connectDB();

  const [pendingRx, dispensedRx, totalMeds, lowStockMeds] = await Promise.all([
    Prescription.find({ status: "routed_to_pharmacy" })
      .sort({ createdAt: -1 })
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .lean(),
    Prescription.countDocuments({ status: "dispensed" }),
    MedicineInventory.countDocuments({ isActive: true }),
    MedicineInventory.find({
      isActive: true,
      $expr: { $lte: ["$stockQuantity", "$reorderLevel"] },
    }).lean(),
  ]);

  const stats = [
    { label: "Prescriptions in Queue", value: pendingRx.length, icon: ClipboardList, color: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400" },
    { label: "Total Dispensed", value: dispensedRx, icon: Pill, color: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400" },
    { label: "Medicine Catalog", value: totalMeds, icon: Package, color: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" },
    { label: "Low Stock Alerts", value: lowStockMeds.length, icon: AlertTriangle, color: "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pharmacy Operations 👋</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Dispense prescriptions and manage medicine inventory
        </p>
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

      {/* Low stock alerts */}
      {lowStockMeds.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-red-700 dark:text-red-400 text-sm">Low Stock Warnings</h3>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockMeds.map((med: any) => (
              <div key={med._id.toString()} className="bg-white dark:bg-gray-800 p-3 rounded-xl border border-red-100 dark:border-red-900/30 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{med.name}</p>
                  <p className="text-xs text-gray-500">Reorder Level: {med.reorderLevel}</p>
                </div>
                <span className="text-xs px-2 py-1 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 font-bold rounded-lg">
                  {med.stockQuantity} left
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Prescription Queue */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Prescription Queue (Waiting for Dispensing)</h3>
          <Link href="/pharmacist/queue" className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
            Full queue
          </Link>
        </div>
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {pendingRx.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No pending prescriptions in queue</div>
          ) : (
            pendingRx.map((rx: any) => (
              <div key={rx._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center flex-shrink-0">
                  <Pill className="w-5 h-5 text-purple-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Patient: {rx.patientId?.userId?.firstName} {rx.patientId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {rx.items.length} item{rx.items.length !== 1 ? "s" : ""} • Routed {formatDate(rx.createdAt)}
                  </p>
                </div>
                <Link
                  href="/pharmacist/queue"
                  className="px-3 py-1.5 gradient-primary text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity"
                >
                  Dispense
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
