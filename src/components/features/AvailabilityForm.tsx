"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import toast from "react-hot-toast";
import { Loader2, Plus, Trash2, Clock } from "lucide-react";
import { DAYS_OF_WEEK } from "@/lib/constants";

interface Props {
  doctorId: string;
  initialData: {
    consultationFee: number;
    bio?: string;
    experience?: number;
    roomNumber?: string;
    availability: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      maxAppointments?: number;
    }>;
  };
}

export function AvailabilityForm({ doctorId, initialData }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, control } = useForm({
    defaultValues: {
      consultationFee: initialData.consultationFee || 150,
      bio: initialData.bio || "",
      experience: initialData.experience || 0,
      availability: initialData.availability.length > 0 ? initialData.availability : [
        { dayOfWeek: 1, startTime: "09:00", endTime: "13:00", maxAppointments: 10 }
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "availability",
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/doctors/${doctorId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        toast.success("Availability updated successfully!");
      } else {
        const json = await res.json();
        toast.error(json.error || "Update failed");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Consultation Fee (BDT / ৳)</label>
          <input
            {...register("consultationFee", { valueAsNumber: true })}
            type="number"
            min={0}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Years of Experience</label>
          <input
            {...register("experience", { valueAsNumber: true })}
            type="number"
            min={0}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Bio / Overview</label>
        <textarea
          {...register("bio")}
          rows={3}
          placeholder="Brief introduction about your experience and medical practice..."
          className={`${inputClass} resize-none`}
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-500" />
            Weekly Schedule Slots
          </h3>
          <button
            type="button"
            onClick={() => append({ dayOfWeek: 1, startTime: "09:00", endTime: "13:00", maxAppointments: 10 })}
            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Day Slot
          </button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-center gap-3 p-3 border border-gray-100 dark:border-gray-700 rounded-xl bg-gray-50/50 dark:bg-gray-800/50">
              <div className="flex-1">
                <select {...register(`availability.${index}.dayOfWeek`, { valueAsNumber: true })} className={inputClass}>
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
              <div className="w-32">
                <input {...register(`availability.${index}.startTime`)} type="time" className={inputClass} />
              </div>
              <span className="text-gray-400 text-xs">to</span>
              <div className="w-32">
                <input {...register(`availability.${index}.endTime`)} type="time" className={inputClass} />
              </div>
              <div className="w-24">
                <input
                  {...register(`availability.${index}.maxAppointments`, { valueAsNumber: true })}
                  type="number"
                  min={1}
                  placeholder="Max appts"
                  className={inputClass}
                />
              </div>
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(index)} className="text-red-400 hover:text-red-600 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="px-6 py-2.5 gradient-primary text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {isLoading ? "Saving..." : "Save Availability"}
      </button>
    </form>
  );
}
