"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import toast from "react-hot-toast";
import { Plus, X, Loader2, DollarSign, Trash2 } from "lucide-react";

export function CreateBillModal() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetch("/api/appointments?limit=30")
        .then((res) => res.json())
        .then((json) => {
          if (json.success) setAppointments(json.data.appointments);
        })
        .catch(() => {});
    }
  }, [isOpen]);

  const { register, handleSubmit, control, watch } = useForm({
    defaultValues: {
      appointmentId: "",
      tax: 0,
      discount: 0,
      notes: "",
      lineItems: [
        { category: "consultation", description: "Consultation Fee", quantity: 1, unitPrice: 150, amount: 150 },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "lineItems" });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Bill generated successfully!");
        setIsOpen(false);
        router.refresh();
      } else {
        toast.error(json.error || "Failed to generate bill");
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
        Generate Bill
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 space-y-4 relative max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-500" />
                Generate Patient Bill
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
                  {appointments.map((a: any) => (
                    <option key={a._id.toString()} value={a._id.toString()}>
                      {a.patientId?.userId?.firstName} {a.patientId?.userId?.lastName} ({new Date(a.scheduledStart).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300">Line Items</h4>
                  <button
                    type="button"
                    onClick={() => append({ category: "other", description: "Medical Service", quantity: 1, unitPrice: 50, amount: 50 })}
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    + Add Item
                  </button>
                </div>
                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-12 gap-2 items-center p-2.5 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="col-span-5">
                        <input {...register(`lineItems.${index}.description`)} placeholder="Description" className={inputClass} />
                      </div>
                      <div className="col-span-2">
                        <input
                          {...register(`lineItems.${index}.quantity`, { valueAsNumber: true })}
                          type="number"
                          min={1}
                          placeholder="Qty"
                          className={inputClass}
                        />
                      </div>
                      <div className="col-span-4">
                        <input
                          {...register(`lineItems.${index}.amount`, { valueAsNumber: true })}
                          type="number"
                          min={0}
                          placeholder="Amount"
                          className={inputClass}
                        />
                      </div>
                      <div className="col-span-1 text-right">
                        {fields.length > 1 && (
                          <button type="button" onClick={() => remove(index)} className="text-red-400 hover:text-red-600">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Tax (BDT / ৳)</label>
                  <input {...register("tax", { valueAsNumber: true })} type="number" min={0} className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Discount (BDT / ৳)</label>
                  <input {...register("discount", { valueAsNumber: true })} type="number" min={0} className={inputClass} />
                </div>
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
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Generate Bill"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
