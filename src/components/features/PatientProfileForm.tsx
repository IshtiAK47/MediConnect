"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { Loader2, Plus, X } from "lucide-react";
import { BLOOD_GROUPS } from "@/lib/constants";

const schema = z.object({
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  bloodGroup: z.string().optional(),
  address: z.object({
    line1: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    relationship: z.string().optional(),
    phone: z.string().optional(),
  }).optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  patientId: string;
  initialData: {
    gender?: string;
    bloodGroup?: string;
    allergies?: string[];
    address?: Record<string, string>;
    emergencyContact?: Record<string, string>;
  };
}

export function PatientProfileForm({ patientId, initialData }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [allergies, setAllergies] = useState<string[]>(initialData.allergies || []);
  const [allergyInput, setAllergyInput] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      gender: initialData.gender as FormData["gender"],
      bloodGroup: initialData.bloodGroup,
      address: initialData.address as FormData["address"],
      emergencyContact: initialData.emergencyContact as FormData["emergencyContact"],
    },
  });

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/patients/${patientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, allergies }),
      });
      if (res.ok) {
        toast.success("Profile updated successfully!");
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

  const addAllergy = () => {
    if (allergyInput.trim() && !allergies.includes(allergyInput.trim())) {
      setAllergies([...allergies, allergyInput.trim()]);
      setAllergyInput("");
    }
  };

  const inputClass = "w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Gender</label>
          <select {...register("gender")} className={inputClass}>
            <option value="prefer_not_to_say">Prefer not to say</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Blood Group</label>
          <select {...register("bloodGroup")} className={inputClass}>
            <option value="">Select...</option>
            {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
          </select>
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Address</h4>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <input {...register("address.line1")} placeholder="Street address" className={inputClass} />
          </div>
          <input {...register("address.city")} placeholder="City" className={inputClass} />
          <input {...register("address.state")} placeholder="State/Region" className={inputClass} />
          <input {...register("address.country")} placeholder="Country" className={inputClass} />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Emergency Contact</h4>
        <div className="grid grid-cols-3 gap-3">
          <input {...register("emergencyContact.name")} placeholder="Contact name" className={inputClass} />
          <input {...register("emergencyContact.relationship")} placeholder="Relationship" className={inputClass} />
          <input {...register("emergencyContact.phone")} placeholder="Phone number" className={inputClass} />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3 uppercase tracking-wide">Allergies</h4>
        <div className="flex flex-wrap gap-2 mb-2">
          {allergies.map((a) => (
            <span key={a} className="flex items-center gap-1 px-2.5 py-1 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-full text-xs font-medium">
              {a}
              <button type="button" onClick={() => setAllergies(allergies.filter((x) => x !== a))}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={allergyInput}
            onChange={(e) => setAllergyInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addAllergy(); } }}
            placeholder="Add allergy (e.g. Penicillin)"
            className={inputClass}
          />
          <button type="button" onClick={addAllergy} className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <Plus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="px-6 py-2.5 gradient-primary text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-all disabled:opacity-50 flex items-center gap-2"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        {isLoading ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}
