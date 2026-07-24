"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, CreditCard } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Props {
  billId: string;
  amount: number;
}

export function PayBillButton({ billId, amount }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [paid, setPaid] = useState(false);

  const handlePay = async () => {
    if (!confirm(`Pay ${formatCurrency(amount)}?`)) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/bills/${billId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "paid", paymentMethod: "Online" }),
      });
      if (res.ok) {
        toast.success("Payment successful! Receipt generated.");
        setPaid(true);
      } else {
        toast.error("Payment failed. Please try again.");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (paid) {
    return <span className="text-xs text-green-600 dark:text-green-400 font-medium">✓ Paid</span>;
  }

  return (
    <button
      onClick={handlePay}
      disabled={isLoading}
      className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
    >
      {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <CreditCard className="w-3 h-3" />}
      Pay Now
    </button>
  );
}
