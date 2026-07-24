import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, Appointment, Patient, User, Prescription, LabTest } from "@/models";
import { redirect } from "next/navigation";
import { formatDate, calculateAge } from "@/lib/utils";
import { Users, Search, ChevronRight, AlertCircle, Pill, FlaskConical } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "My Patients" };

export default async function DoctorPatientsPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "doctor") redirect("/login");

  await connectDB();
  const doctor = await Doctor.findOne({ userId: session.user.id }).lean();
  if (!doctor) return <div className="p-6">Doctor profile not found.</div>;

  // Get all unique patients
  const patientIds = await Appointment.distinct("patientId", { doctorId: doctor._id });
  const patients = await Patient.find({ _id: { $in: patientIds } })
    .populate({ path: "userId", model: "User" })
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Patients</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{patients.length} patients under your care</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
        <div className="divide-y divide-gray-50 dark:divide-gray-700">
          {patients.length === 0 ? (
            <div className="p-12 text-center">
              <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No patients yet</p>
            </div>
          ) : (
            patients.map((patient: any) => (
              <div key={patient._id.toString()} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {patient.userId?.firstName?.charAt(0)}{patient.userId?.lastName?.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white">
                    {patient.userId?.firstName} {patient.userId?.lastName}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    <span>{patient.userId?.email}</span>
                    <span>Age {calculateAge(patient.dateOfBirth)}</span>
                    <span>Blood: {patient.bloodGroup || "Unknown"}</span>
                  </div>
                  {patient.allergies?.length > 0 && (
                    <div className="flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3 h-3 text-red-500" />
                      <span className="text-xs text-red-500">Allergies: {patient.allergies.join(", ")}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/doctor/prescriptions/new?patientId=${patient._id.toString()}`}
                    className="text-xs px-2.5 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center gap-1"
                  >
                    <Pill className="w-3 h-3" />
                    Prescribe
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
