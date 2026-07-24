"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Plus, Trash2, Loader2, Pill, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";

const itemSchema = z.object({
  medicineId: z.string().min(1, "Select a medicine"),
  medicineName: z.string().min(1),
  dosage: z.string().min(1, "Dosage required"),
  frequency: z.string().min(1, "Frequency required"),
  durationDays: z.number().min(1),
  instructions: z.string().optional(),
  quantity: z.number().min(1),
});

const schema = z.object({
  appointmentId: z.string().min(1, "Select an appointment"),
  diagnosisNotes: z.string().optional(),
  advice: z.string().optional(),
  items: z.array(itemSchema).min(1, "Add at least one medicine"),
});

type FormData = z.infer<typeof schema>;

interface Medicine {
  id: string;
  name: string;
  genericName?: string;
  stockQuantity: number;
  unitPrice: number;
}

interface Appointment {
  id: string;
  patientName: string;
  date: Date | string;
}

interface Props {
  appointments: Appointment[];
  medicines: Medicine[];
  defaultAppointmentId?: string;
}

export function WritePrescriptionForm({ appointments, medicines, defaultAppointmentId }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [medSearch, setMedSearch] = useState<string[]>([]);

  const { register, handleSubmit, control, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      appointmentId: defaultAppointmentId || "",
      items: [{ medicineId: "", medicineName: "", dosage: "", frequency: "Once daily", durationDays: 7, instructions: "", quantity: 7 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success("Prescription issued and sent to pharmacy!");
        router.push("/doctor/schedule");
      } else {
        toast.error(json.error || "Failed to issue prescription");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const selectMedicine = (index: number, med: Medicine) => {
    setValue(`items.${index}.medicineId`, med.id);
    setValue(`items.${index}.medicineName`, med.name);
    const newSearch = [...medSearch];
    newSearch[index] = "";
    setMedSearch(newSearch);
  };

  const filteredMeds = (searchTerm: string) =>
    medicines.filter((m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.genericName || "").toLowerCase().includes(searchTerm.toLowerCase())
    ).slice(0, 8);

  const inputClass = "w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Appointment selection */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Select Appointment</h3>
        <select {...register("appointmentId")} className={inputClass}>
          <option value="">-- Select appointment --</option>
          {appointments.map((a) => (
            <option key={a.id} value={a.id}>
              {a.patientName} — {formatDate(a.date)}
            </option>
          ))}
        </select>
        {errors.appointmentId && <p className="text-red-500 text-xs mt-1">{errors.appointmentId.message}</p>}
        {appointments.length === 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">No appointments without prescriptions found.</p>
        )}
      </div>

      {/* Diagnosis */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Clinical Notes</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Diagnosis Notes</label>
            <textarea {...register("diagnosisNotes")} rows={3} placeholder="Enter diagnosis..." className={`${inputClass} resize-none`} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Doctor's Advice</label>
            <textarea {...register("advice")} rows={2} placeholder="Lifestyle advice, follow-up instructions..." className={`${inputClass} resize-none`} />
          </div>
        </div>
      </div>

      {/* Medicine items */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Medicines</h3>
          <button
            type="button"
            onClick={() => append({ medicineId: "", medicineName: "", dosage: "", frequency: "Once daily", durationDays: 7, instructions: "", quantity: 7 })}
            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Medicine
          </button>
        </div>
        <div className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="border border-gray-100 dark:border-gray-700 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pill className="w-4 h-4 text-purple-500" />
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">Medicine {index + 1}</span>
                </div>
                {fields.length > 1 && (
                  <button type="button" onClick={() => remove(index)} className="text-red-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Medicine search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search medicine..."
                  value={medSearch[index] || watch(`items.${index}.medicineName`) || ""}
                  onChange={(e) => {
                    const newSearch = [...medSearch];
                    newSearch[index] = e.target.value;
                    setMedSearch(newSearch);
                  }}
                  className={inputClass}
                />
                {medSearch[index] && filteredMeds(medSearch[index]).length > 0 && (
                  <div className="absolute z-10 left-0 right-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                    {filteredMeds(medSearch[index]).map((med) => (
                      <button
                        key={med.id}
                        type="button"
                        onClick={() => selectMedicine(index, med)}
                        className="flex items-center justify-between w-full px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-left"
                      >
                        <span className="text-gray-900 dark:text-white">{med.name}</span>
                        <span className="text-xs text-gray-500">Stock: {med.stockQuantity}</span>
                      </button>
                    ))}
                  </div>
                )}
                <input type="hidden" {...register(`items.${index}.medicineId`)} />
                <input type="hidden" {...register(`items.${index}.medicineName`)} />
                {errors.items?.[index]?.medicineId && <p className="text-red-500 text-xs mt-1">{errors.items[index]?.medicineId?.message}</p>}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Dosage</label>
                  <input {...register(`items.${index}.dosage`)} placeholder="e.g. 500mg" className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Frequency</label>
                  <select {...register(`items.${index}.frequency`)} className={inputClass}>
                    <option>Once daily</option>
                    <option>Twice daily</option>
                    <option>Three times daily</option>
                    <option>Four times daily</option>
                    <option>Every 8 hours</option>
                    <option>As needed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Duration (days)</label>
                  <input
                    {...register(`items.${index}.durationDays`, { valueAsNumber: true })}
                    type="number"
                    min={1}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Quantity</label>
                  <input
                    {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                    type="number"
                    min={1}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Special Instructions</label>
                <input {...register(`items.${index}.instructions`)} placeholder="Take with food, etc." className={inputClass} />
              </div>
            </div>
          ))}
        </div>
        {errors.items && typeof errors.items === "object" && "message" in errors.items && (
          <p className="text-red-500 text-xs mt-2">{errors.items.message as string}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 gradient-primary text-white font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Issuing...</> : <><Pill className="w-4 h-4" /> Issue Prescription</>}
      </button>
    </form>
  );
}
