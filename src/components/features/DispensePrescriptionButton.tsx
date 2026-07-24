"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Check } from "lucide-react";

interface Props {
  prescriptionId: string;
}

export function DispensePrescriptionButton({ prescriptionId }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [dispensed, setDispensed] = useState(false);

  const handleDispense = async () => {
    if (!confirm("Confirm dispensing medications? Stock inventory will be automatically updated.")) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/prescriptions/${prescriptionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "dispensed" }),
      });
      if (res.ok) {
        toast.success("Prescription dispensed & inventory updated!");
        setDispensed(true);
      } else {
        const json = await res.json();
        toast.error(json.error || "Dispense failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (dispensed) {
    return <span className="text-xs text-green-600 font-medium">✓ Dispensed</span>;
  }

  return (
    <button
      onClick={handleDispense}
      disabled={isLoading}
      className="flex items-center gap-1.5 px-3 py-1.5 gradient-primary text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
    >
      {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
      Dispense Medicine
    </button>
  );
}
