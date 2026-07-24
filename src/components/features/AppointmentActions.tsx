"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, X } from "lucide-react";

interface Props {
  appointmentId: string;
  status: string;
  role: string;
}

export function AppointmentActions({ appointmentId, status, role }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(status);

  const canCancel = ["pending", "confirmed"].includes(currentStatus);

  const updateStatus = async (newStatus: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setCurrentStatus(newStatus);
        toast.success(`Appointment ${newStatus}`);
      } else {
        toast.error("Failed to update appointment");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (!canCancel) return null;

  return (
    <button
      onClick={() => {
        if (confirm("Are you sure you want to cancel this appointment?")) {
          updateStatus("cancelled");
        }
      }}
      disabled={isLoading}
      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50"
      title="Cancel appointment"
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
    </button>
  );
}
