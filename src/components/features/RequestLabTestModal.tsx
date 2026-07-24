"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Plus, X, Loader2, FlaskConical } from "lucide-react";
import { COMMON_LAB_TESTS } from "@/lib/constants";

const schema = z.object({
  appointmentId: z.string().min(1, "Select an appointment"),
  testName: z.string().min(1, "Select or enter test name"),
  instructions: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  appointments: { id: string; patientName: string }[];
}

export function RequestLabTestModal({ appointments }: Props) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [customTest, setCustomTest] = useState("");

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/lab-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Lab test requested!");
        setIsOpen(false);
        router.refresh();
      } else {
        toast.error(json.error || "Failed to request test");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 py-2 text-sm font-semibold text-white gradient-primary rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
      >
        <Plus className="w-4 h-4" />
        Request Lab Test
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 space-y-4 relative animate-fade-in border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-orange-500" />
                Request Lab Test
              </h3>
              <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Appointment & Patient</label>
                <select {...register("appointmentId")} className={inputClass}>
                  <option value="">-- Select appointment --</option>
                  {appointments.map((a) => (
                    <option key={a.id} value={a.id}>{a.patientName}</option>
                  ))}
                </select>
                {errors.appointmentId && <p className="text-red-500 text-xs mt-1">{errors.appointmentId.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Test Name</label>
                <select
                  onChange={(e) => {
                    if (e.target.value === "custom") {
                      setCustomTest("active");
                    } else {
                      setCustomTest("");
                      setValue("testName", e.target.value);
                    }
                  }}
                  className={inputClass}
                >
                  <option value="">-- Select test --</option>
                  {COMMON_LAB_TESTS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                  <option value="custom">Other (Specify below)...</option>
                </select>
                {customTest === "active" && (
                  <input
                    type="text"
                    placeholder="Enter custom lab test name"
                    onChange={(e) => setValue("testName", e.target.value)}
                    className={`${inputClass} mt-2`}
                  />
                )}
                {errors.testName && <p className="text-red-500 text-xs mt-1">{errors.testName.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Special Instructions</label>
                <textarea
                  {...register("instructions")}
                  rows={3}
                  placeholder="e.g. Fasting 12 hours required..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium text-sm hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-2.5 gradient-primary text-white rounded-xl font-semibold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
