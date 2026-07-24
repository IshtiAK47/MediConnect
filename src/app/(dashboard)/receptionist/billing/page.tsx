import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Bill, Patient, User } from "@/models";
import { redirect } from "next/navigation";
import { formatDate, formatCurrency } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { DollarSign, Receipt } from "lucide-react";
import { CreateBillModal } from "@/components/features/CreateBillModal";

export const metadata = { title: "Billing & Cashier" };

export default async function ReceptionistBillingPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "receptionist") redirect("/login");

  await connectDB();
  const bills = await Bill.find({})
    .sort({ createdAt: -1 })
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Billing & Cashier</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Generate invoices and collect patient payments</p>
        </div>
        <CreateBillModal />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {bills.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No bills generated yet</div>
          ) : (
            bills.map((bill: any) => (
              <div key={bill._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
                  <Receipt className="w-5 h-5 text-green-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    Patient: {bill.patientId?.userId?.firstName} {bill.patientId?.userId?.lastName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Bill #{bill._id.toString().slice(-6).toUpperCase()} • {formatDate(bill.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(bill.totalAmount)}</p>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium inline-block mt-0.5 ${STATUS_COLORS[bill.paymentStatus]}`}>
                    {capitalizeFirst(bill.paymentStatus.replace(/_/g, " "))}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
