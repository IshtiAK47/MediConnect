"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2, Stethoscope, Calendar, Clock, ChevronRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { DAYS_OF_WEEK } from "@/lib/constants";
import { connectDB } from "@/lib/db";
import { Patient } from "@/models";

const schema = z.object({
  doctorId: z.string().min(1, "Please select a doctor"),
  scheduledStart: z.string().min(1, "Please select a date and time"),
  reasonForVisit: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface Doctor {
  userId: string;
  profileId: string;
  name: string;
  specialization: string;
  consultationFee: number;
  availability: { dayOfWeek: number; startTime: string; endTime: string }[];
}

interface Props {
  doctors: Doctor[];
  patientId: string;
}

export function BookAppointmentForm({ doctors, patientId }: Props) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  const { register, handleSubmit, control, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      // First get the patient profile ID
      const profileRes = await fetch("/api/patients");
      // Actually use the userId to find patient
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId: patientId, // Will be resolved server-side
          doctorId: selectedDoctor?.profileId || data.doctorId,
          scheduledStart: data.scheduledStart,
          reasonForVisit: data.reasonForVisit,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        toast.success("Appointment booked successfully!");
        router.push("/patient/appointments");
      } else {
        toast.error(json.error || "Failed to book appointment");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getDayLabel = (day: number) => DAYS_OF_WEEK.find((d) => d.value === day)?.label || "";

  const inputClass = "w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Step 1: Select doctor */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full gradient-primary text-white text-xs flex items-center justify-center font-bold">1</span>
          Select a Doctor
        </h3>
        <div className="space-y-2">
          {doctors.map((doctor) => (
            <label
              key={doctor.profileId}
              className={`flex items-center gap-4 p-3 rounded-xl border cursor-pointer transition-all ${
                selectedDoctor?.profileId === doctor.profileId
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                  : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
              }`}
            >
              <input
                type="radio"
                {...register("doctorId")}
                value={doctor.profileId}
                className="sr-only"
                onChange={() => setSelectedDoctor(doctor)}
              />
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                <Stethoscope className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">{doctor.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{doctor.specialization}</p>
                {doctor.availability.length > 0 && (
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                    Available: {doctor.availability.map((a) => getDayLabel(a.dayOfWeek)).join(", ")}
                  </p>
                )}
              </div>
              <span className="text-sm font-semibold text-gray-900 dark:text-white">
                {formatCurrency(doctor.consultationFee)}
              </span>
            </label>
          ))}
        </div>
        {errors.doctorId && <p className="text-red-500 text-xs mt-2">{errors.doctorId.message}</p>}
      </div>

      {/* Step 2: Date & Time */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full gradient-primary text-white text-xs flex items-center justify-center font-bold">2</span>
          Choose Date & Time
        </h3>
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Appointment Date & Time</label>
          <input
            {...register("scheduledStart")}
            type="datetime-local"
            min={new Date().toISOString().slice(0, 16)}
            className={inputClass}
          />
          {errors.scheduledStart && <p className="text-red-500 text-xs mt-1">{errors.scheduledStart.message}</p>}
        </div>
      </div>

      {/* Step 3: Reason */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <span className="w-6 h-6 rounded-full gradient-primary text-white text-xs flex items-center justify-center font-bold">3</span>
          Reason for Visit (Optional)
        </h3>
        <textarea
          {...register("reasonForVisit")}
          placeholder="Briefly describe your symptoms or reason for visiting..."
          rows={3}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Summary */}
      {selectedDoctor && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 border border-blue-100 dark:border-blue-900/30">
          <h4 className="text-xs font-semibold text-blue-700 dark:text-blue-400 mb-2">Booking Summary</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Doctor</span>
              <span className="font-medium text-gray-900 dark:text-white">{selectedDoctor.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600 dark:text-gray-400">Consultation Fee</span>
              <span className="font-semibold text-gray-900 dark:text-white">{formatCurrency(selectedDoctor.consultationFee)}</span>
            </div>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="w-full py-3 gradient-primary text-white font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Booking...</>
        ) : (
          <><Calendar className="w-4 h-4" /> Confirm Booking</>
        )}
      </button>
    </form>
  );
}
