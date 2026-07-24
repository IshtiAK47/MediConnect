import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Patient, User } from "@/models";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, UserPlus, Phone, Mail } from "lucide-react";
import { calculateAge, formatDate } from "@/lib/utils";

export const metadata = { title: "Patient Directory" };

export default async function ReceptionistPatientsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "receptionist") redirect("/login");

  await connectDB();
  const patients = await Patient.find({})
    .populate({ path: "userId", model: "User" })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Patient Directory</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{patients.length} registered patients</p>
        </div>
        <Link
          href="/receptionist/patients/register"
          className="px-4 py-2 text-sm font-semibold text-white gradient-primary rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Register Patient
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {patients.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No registered patients</div>
          ) : (
            patients.map((p: any) => (
              <div key={p._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {p.userId?.firstName?.charAt(0)}{p.userId?.lastName?.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {p.userId?.firstName} {p.userId?.lastName}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{p.userId?.email}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{p.userId?.phone || "No phone"}</span>
                    <span>Age {calculateAge(p.dateOfBirth)}</span>
                    <span>Blood: {p.bloodGroup || "Unknown"}</span>
                  </div>
                </div>
                <div className="text-right text-xs text-gray-400">
                  Registered {formatDate(p.createdAt)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
