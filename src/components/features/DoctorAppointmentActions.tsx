"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";

interface Props {
  appointmentId: string;
  currentStatus: string;
}

const STATUS_TRANSITIONS: Record<string, { label: string; next: string; color: string }[]> = {
  confirmed: [
    { label: "Check In", next: "checked_in", color: "bg-blue-500 text-white" },
    { label: "Cancel", next: "cancelled", color: "bg-red-100 text-red-600 dark:bg-red-900/20" },
  ],
  checked_in: [
    { label: "Start", next: "in_consultation", color: "bg-purple-500 text-white" },
  ],
  in_consultation: [
    { label: "Complete", next: "completed", color: "bg-green-500 text-white" },
  ],
  pending: [
    { label: "Confirm", next: "confirmed", color: "bg-blue-500 text-white" },
    { label: "Cancel", next: "cancelled", color: "bg-red-100 text-red-600 dark:bg-red-900/20" },
  ],
};

export function DoctorAppointmentActions({ appointmentId, currentStatus }: Props) {
  const [status, setStatus] = useState(currentStatus);
  const [isLoading, setIsLoading] = useState(false);

  const transitions = STATUS_TRANSITIONS[status] || [];

  const updateStatus = async (newStatus: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
        toast.success(`Status updated to ${newStatus.replace(/_/g, " ")}`);
      } else {
        toast.error("Failed to update status");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (transitions.length === 0) return null;

  return (
    <div className="flex gap-1.5">
      {transitions.map((t) => (
        <button
          key={t.next}
          onClick={() => updateStatus(t.next)}
          disabled={isLoading}
          className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors disabled:opacity-50 ${t.color}`}
        >
          {isLoading ? <Loader2 className="w-3 h-3 animate-spin inline" /> : t.label}
        </button>
      ))}
    </div>
  );
}
