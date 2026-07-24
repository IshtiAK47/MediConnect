import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import { Doctor, Appointment, Patient, User, MedicineInventory } from "@/models";
import { redirect } from "next/navigation";
import { WritePrescriptionForm } from "@/components/features/WritePrescriptionForm";

export const metadata = { title: "Write Prescription" };

export default async function WritePrescriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ patientId?: string; appointmentId?: string }>;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "doctor") redirect("/login");

  const { patientId: qPatientId, appointmentId: qAppointmentId } = await searchParams;

  await connectDB();
  const doctor = await Doctor.findOne({ userId: session.user.id }).lean();
  if (!doctor) return <div className="p-6">Doctor profile not found.</div>;

  // Get recent appointments (completed/in_consultation) for this doctor without prescriptions
  const appointments = await Appointment.find({
    doctorId: doctor._id,
    status: { $in: ["in_consultation", "completed"] },
    prescriptionId: { $exists: false },
  })
    .sort({ scheduledStart: -1 })
    .limit(20)
    .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
    .lean();

  const medicines = await MedicineInventory.find({ isActive: true, stockQuantity: { $gt: 0 } })
    .sort({ name: 1 })
    .lean();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Write Prescription</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Issue a prescription for a patient</p>
      </div>
      <WritePrescriptionForm
        appointments={appointments.map((a: any) => ({
          id: a._id.toString(),
          patientName: `${a.patientId?.userId?.firstName} ${a.patientId?.userId?.lastName}`,
          date: a.scheduledStart,
        }))}
        medicines={medicines.map((m: any) => ({
          id: m._id.toString(),
          name: m.name,
          genericName: m.genericName,
          stockQuantity: m.stockQuantity,
          unitPrice: m.unitPrice,
        }))}
        defaultAppointmentId={qAppointmentId || ""}
      />
    </div>
  );
}
