import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Bill, Patient } from "@/models";
import { redirect } from "next/navigation";
import { formatDate, formatCurrency } from "@/lib/utils";
import { STATUS_COLORS, capitalizeFirst } from "@/lib";
import { DollarSign, Receipt } from "lucide-react";
import { PayBillButton } from "@/components/features/PayBillButton";

export const metadata = { title: "Bills & Payments" };

export default async function PatientBillsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "patient") redirect("/login");

  await connectDB();
  const patient = await Patient.findOne({ userId: session.user.id }).lean();
  if (!patient) return <div className="p-6">Patient profile not found.</div>;

  const bills = await Bill.find({ patientId: patient._id })
    .sort({ createdAt: -1 })
    .lean();

  const totalPending = bills
    .filter((b: any) => b.paymentStatus === "pending")
    .reduce((sum: number, b: any) => sum + b.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bills & Payments</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Your billing and payment history</p>
        </div>
        {totalPending > 0 && (
          <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl">
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">Outstanding Balance</p>
            <p className="text-lg font-bold text-red-700 dark:text-red-400">{formatCurrency(totalPending)}</p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        {bills.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center">
            <DollarSign className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No bills yet</p>
          </div>
        ) : (
          bills.map((bill: any) => (
            <div key={bill._id.toString()} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
                    <Receipt className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Bill #{bill._id.toString().slice(-6).toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(bill.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[bill.paymentStatus]}`}>
                    {capitalizeFirst(bill.paymentStatus.replace(/_/g, " "))}
                  </span>
                  {bill.paymentStatus === "pending" && (
                    <PayBillButton billId={bill._id.toString()} amount={bill.totalAmount} />
                  )}
                </div>
              </div>

              <div className="px-5 py-4">
                <div className="space-y-2 mb-4">
                  {bill.lineItems.map((item: any, i: number) => (
                    <div key={i} className="flex justify-between text-sm">
                      <div>
                        <span className="text-gray-900 dark:text-white">{item.description}</span>
                        <span className="text-gray-400 dark:text-gray-500 ml-2 text-xs">x{item.quantity}</span>
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">{formatCurrency(item.amount)}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 dark:border-gray-700 pt-3 space-y-1.5">
                  {bill.tax > 0 && (
                    <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
                      <span>Tax</span><span>{formatCurrency(bill.tax)}</span>
                    </div>
                  )}
                  {bill.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600 dark:text-green-400">
                      <span>Discount</span><span>-{formatCurrency(bill.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-gray-900 dark:text-white">
                    <span>Total</span><span>{formatCurrency(bill.totalAmount)}</span>
                  </div>
                </div>
                {bill.paidAt && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Paid on {formatDate(bill.paidAt)}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
