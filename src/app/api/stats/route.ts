import { auth } from "@/auth";
import { connectDB } from "@/lib/db";
import {
  User, Patient, Doctor, Appointment, Prescription,
  LabTest, Bill, MedicineInventory
} from "@/models";
import { buildApiError, buildApiSuccess } from "@/lib/utils";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return buildApiError("Unauthorized", 401);

  await connectDB();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    totalPatients,
    totalDoctors,
    totalAppointments,
    todayAppointments,
    pendingPrescriptions,
    pendingLabTests,
    pendingBills,
    totalRevenue,
    lowStockCount,
    appointmentsByStatus,
    recentAppointments,
  ] = await Promise.all([
    User.countDocuments({ role: "patient", isActive: true }),
    User.countDocuments({ role: "doctor", isActive: true }),
    Appointment.countDocuments({}),
    Appointment.countDocuments({
      scheduledStart: { $gte: today, $lt: tomorrow },
      status: { $nin: ["cancelled", "no_show"] },
    }),
    Prescription.countDocuments({ status: "routed_to_pharmacy" }),
    LabTest.countDocuments({ status: { $in: ["requested", "sample_collected", "in_progress"] } }),
    Bill.countDocuments({ paymentStatus: "pending" }),
    Bill.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    MedicineInventory.countDocuments({
      isActive: true,
      $expr: { $lte: ["$stockQuantity", "$reorderLevel"] },
    }),
    Appointment.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Appointment.find({})
      .sort({ scheduledStart: -1 })
      .limit(5)
      .populate({ path: "patientId", populate: { path: "userId", model: "User" } })
      .populate({ path: "doctorId", populate: { path: "userId", model: "User" } })
      .lean(),
  ]);

  // Monthly appointment data for chart (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyData = await Appointment.aggregate([
    { $match: { scheduledStart: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: "$scheduledStart" },
          month: { $month: "$scheduledStart" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  // Monthly revenue
  const monthlyRevenue = await Bill.aggregate([
    { $match: { paymentStatus: "paid", createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        total: { $sum: "$totalAmount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  return buildApiSuccess({
    totalPatients,
    totalDoctors,
    totalAppointments,
    todayAppointments,
    pendingPrescriptions,
    pendingLabTests,
    pendingBills,
    totalRevenue: totalRevenue[0]?.total || 0,
    lowStockCount,
    appointmentsByStatus,
    monthlyData,
    monthlyRevenue,
    recentAppointments,
  });
}
