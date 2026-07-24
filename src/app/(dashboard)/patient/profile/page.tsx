import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Patient, User } from "@/models";
import { redirect } from "next/navigation";
import { PatientProfileForm } from "@/components/features/PatientProfileForm";
import { formatDate, calculateAge } from "@/lib/utils";
import { User as UserIcon, MapPin, Phone, AlertCircle, Heart } from "lucide-react";

export const metadata = { title: "My Profile" };

export default async function PatientProfilePage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "patient") redirect("/login");

  await connectDB();
  const user = await User.findById(session.user.id).lean();
  const patient = await Patient.findOne({ userId: session.user.id }).lean();

  if (!patient || !user) {
    return <div className="p-6 text-center text-gray-500">Profile not found.</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your personal and medical information</p>
      </div>

      {/* Profile header */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
            <span className="text-2xl font-bold">{user.firstName.charAt(0)}{user.lastName.charAt(0)}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold">{user.firstName} {user.lastName}</h2>
            <p className="text-blue-100 text-sm">{user.email}</p>
            <div className="flex flex-wrap gap-4 mt-2 text-sm text-blue-100">
              <span>Age {calculateAge(patient.dateOfBirth)}</span>
              <span>•</span>
              <span>{patient.bloodGroup || "Blood group unknown"}</span>
              <span>•</span>
              <span className="capitalize">{patient.gender}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick info cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <Phone className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Phone</span>
          </div>
          <p className="text-sm font-medium text-gray-900 dark:text-white">{user.phone || "Not provided"}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-blue-500" />
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">City</span>
          </div>
          <p className="text-sm font-medium text-gray-900 dark:text-white">{patient.address?.city || "Not provided"}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-4 h-4 text-red-500" />
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">Blood Group</span>
          </div>
          <p className="text-sm font-bold text-gray-900 dark:text-white">{patient.bloodGroup || "Unknown"}</p>
        </div>
      </div>

      {/* Allergies */}
      {patient.allergies.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <h3 className="text-sm font-semibold text-red-700 dark:text-red-400">Known Allergies</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {patient.allergies.map((a: string) => (
              <span key={a} className="px-2.5 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-xs font-medium">
                {a}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Emergency contact */}
      {patient.emergencyContact?.name && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Emergency Contact</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-0.5">Name</p>
              <p className="font-medium text-gray-900 dark:text-white">{patient.emergencyContact.name}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-0.5">Relationship</p>
              <p className="font-medium text-gray-900 dark:text-white">{patient.emergencyContact.relationship}</p>
            </div>
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-xs mb-0.5">Phone</p>
              <p className="font-medium text-gray-900 dark:text-white">{patient.emergencyContact.phone}</p>
            </div>
          </div>
        </div>
      )}

      {/* Edit form */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-5">Edit Profile</h3>
        <PatientProfileForm
          patientId={patient.userId.toString()}
          initialData={{
            gender: patient.gender,
            bloodGroup: patient.bloodGroup,
            allergies: patient.allergies,
            address: patient.address,
            emergencyContact: patient.emergencyContact,
          }}
        />
      </div>
    </div>
  );
}
