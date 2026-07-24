import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { MedicineInventory } from "@/models";
import { redirect } from "next/navigation";
import { formatDate, formatCurrency } from "@/lib/utils";
import { Package, AlertTriangle, Plus } from "lucide-react";
import { AddMedicineModal } from "@/components/features/AddMedicineModal";

export const metadata = { title: "Medicine Inventory" };

export default async function PharmacistInventoryPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "pharmacist") redirect("/login");

  await connectDB();
  const medicines = await MedicineInventory.find({ isActive: true })
    .sort({ name: 1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Medicine Inventory</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{medicines.length} items in catalog</p>
        </div>
        <AddMedicineModal />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 uppercase text-xs">
              <tr>
                <th className="px-5 py-3">Medicine Name</th>
                <th className="px-5 py-3">SKU / Batch</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Unit Price</th>
                <th className="px-5 py-3">Expiry Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
              {medicines.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-gray-500">No medicines in inventory</td>
                </tr>
              ) : (
                medicines.map((med: any) => {
                  const isLowStock = med.stockQuantity <= med.reorderLevel;
                  return (
                    <tr key={med._id.toString()} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900 dark:text-white">{med.name}</p>
                        {med.genericName && <p className="text-xs text-gray-500">{med.genericName}</p>}
                      </td>
                      <td className="px-5 py-4 text-xs font-mono text-gray-600 dark:text-gray-400">
                        {med.sku}<br /><span className="text-gray-400">{med.batchNumber}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium">
                          {med.category || "General"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                          isLowStock ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        }`}>
                          {med.stockQuantity} units {isLowStock && "⚠️"}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">
                        {formatCurrency(med.unitPrice)}
                      </td>
                      <td className="px-5 py-4 text-xs text-gray-500">
                        {formatDate(med.expiryDate)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
