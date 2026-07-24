import { buildApiError, buildApiSuccess } from "@/lib/utils";
import { connectDB } from "@/lib/db";
import {
  User, Patient, Doctor, Appointment, Prescription,
  MedicineInventory, LabTest, Bill, Notification
} from "@/models";
import bcrypt from "bcryptjs";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return buildApiError("Seed not available in production", 403);
  }

  try {
    await connectDB();

    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Patient.deleteMany({}),
      Doctor.deleteMany({}),
      Appointment.deleteMany({}),
      Prescription.deleteMany({}),
      LabTest.deleteMany({}),
      Bill.deleteMany({}),
      MedicineInventory.deleteMany({}),
      Notification.deleteMany({}),
    ]);

    const passwordHash = await bcrypt.hash("Password123!", 10);

    // Create users with authentic Bangladeshi names
    const users = await User.insertMany([
      { firstName: "System", lastName: "Admin", email: "admin@mediconnect.local", passwordHash, role: "admin", phone: "+880 1700 000000" },
      { firstName: "Rahat", lastName: "Ahmed", email: "rahat.patient@mediconnect.local", passwordHash, role: "patient", phone: "+880 1711 000001" },
      { firstName: "Sumaiya", lastName: "Kabir", email: "sumaiya.patient@mediconnect.local", passwordHash, role: "patient", phone: "+880 1819 000002" },
      { firstName: "Farhan", lastName: "Hasan", email: "farhan.patient@mediconnect.local", passwordHash, role: "patient", phone: "+880 1912 000003" },
      { firstName: "Arif", lastName: "Rahman", email: "arif.doctor@mediconnect.local", passwordHash, role: "doctor", phone: "+880 1714 000004" },
      { firstName: "Nusrat", lastName: "Jahan", email: "nusrat.doctor@mediconnect.local", passwordHash, role: "doctor", phone: "+880 1715 000005" },
      { firstName: "Tanvir", lastName: "Chowdhury", email: "tanvir.doctor@mediconnect.local", passwordHash, role: "doctor", phone: "+880 1716 000006" },
      { firstName: "Anika", lastName: "Tabassum", email: "reception@mediconnect.local", passwordHash, role: "receptionist", phone: "+880 1717 000007" },
      { firstName: "Mahmudul", lastName: "Karim", email: "pharmacy@mediconnect.local", passwordHash, role: "pharmacist", phone: "+880 1718 000008" },
      { firstName: "Shakil", lastName: "Hossain", email: "lab@mediconnect.local", passwordHash, role: "lab_technician", phone: "+880 1719 000009" },
    ]);

    const [adminUser, pUser1, pUser2, pUser3, dUser1, dUser2, dUser3, recUser] = users;

    // Create Bangladeshi patient profiles
    const [patient1, patient2, patient3] = await Patient.insertMany([
      {
        userId: pUser1._id,
        dateOfBirth: new Date("1996-04-12"),
        gender: "male",
        bloodGroup: "O+",
        address: { line1: "House 42, Road 7A", city: "Dhanmondi, Dhaka", country: "Bangladesh" },
        allergies: ["Penicillin", "Sulfa drugs"],
        emergencyContact: { name: "Tanvir Ahmed", relationship: "Brother", phone: "+880 1711 999999" },
        medicalHistory: [
          { condition: "Seasonal Asthma", diagnosedAt: new Date("2021-02-01"), status: "monitoring", notes: "Uses inhaler as needed." },
          { condition: "Hypertension", diagnosedAt: new Date("2023-06-15"), status: "active", notes: "On medication." },
        ],
      },
      {
        userId: pUser2._id,
        dateOfBirth: new Date("1989-09-23"),
        gender: "female",
        bloodGroup: "A+",
        address: { line1: "House 12, Road 103", city: "Gulshan 2, Dhaka", country: "Bangladesh" },
        allergies: [],
        emergencyContact: { name: "Rashid Kabir", relationship: "Spouse", phone: "+880 1819 888888" },
        medicalHistory: [
          { condition: "Type 2 Diabetes", diagnosedAt: new Date("2020-03-10"), status: "active", notes: "Diet controlled." },
        ],
      },
      {
        userId: pUser3._id,
        dateOfBirth: new Date("2001-07-05"),
        gender: "male",
        bloodGroup: "B+",
        address: { line1: "88 Agrabad Commercial Area", city: "Chittagong", country: "Bangladesh" },
        allergies: ["Aspirin"],
        emergencyContact: { name: "Kabir Hasan", relationship: "Father", phone: "+880 1912 777777" },
        medicalHistory: [],
      },
    ]);

    // Create doctor profiles in Bangladesh
    const [doctor1, doctor2, doctor3] = await Doctor.insertMany([
      {
        userId: dUser1._id,
        specialization: "General Medicine",
        department: "Internal Medicine",
        licenseNumber: "BMDC-A10001",
        roomNumber: "Room 101",
        consultationFee: 800,
        bio: "Dr. Arif Rahman is a senior consultant physician with over 12 years of clinical experience in Dhaka.",
        qualifications: ["MBBS (Dhaka Medical College)", "FCPS (Medicine)"],
        experience: 12,
        availability: [
          { dayOfWeek: 1, startTime: "09:00", endTime: "13:00", maxAppointments: 12 },
          { dayOfWeek: 3, startTime: "10:00", endTime: "14:00", maxAppointments: 10 },
          { dayOfWeek: 5, startTime: "09:00", endTime: "12:00", maxAppointments: 8 },
        ],
      },
      {
        userId: dUser2._id,
        specialization: "Dermatology",
        department: "Outpatient",
        licenseNumber: "BMDC-A10002",
        roomNumber: "Room 204",
        consultationFee: 1000,
        bio: "Dr. Nusrat Jahan specializes in dermatology and skin care with 8 years of clinical practice.",
        qualifications: ["MBBS (BSMMU)", "DDV (Dermatology)"],
        experience: 8,
        availability: [
          { dayOfWeek: 2, startTime: "08:30", endTime: "12:30", maxAppointments: 8 },
          { dayOfWeek: 4, startTime: "13:00", endTime: "17:00", maxAppointments: 8 },
        ],
      },
      {
        userId: dUser3._id,
        specialization: "Cardiology",
        department: "Cardiology",
        licenseNumber: "BMDC-A10003",
        roomNumber: "Room 305",
        consultationFee: 1500,
        bio: "Dr. Tanvir Chowdhury is a renowned cardiologist specializing in interventional cardiology and heart care.",
        qualifications: ["MBBS (Chittagong Medical College)", "MD (Cardiology)", "FCPS"],
        experience: 15,
        availability: [
          { dayOfWeek: 1, startTime: "14:00", endTime: "17:00", maxAppointments: 6 },
          { dayOfWeek: 4, startTime: "09:00", endTime: "12:00", maxAppointments: 6 },
        ],
      },
    ]);

    // Create medicine inventory in BDT (৳)
    const [med1, med2, med3, med4, med5] = await MedicineInventory.insertMany([
      { name: "Amoxicillin 500mg (Napa)", genericName: "Amoxicillin", sku: "MED-0001", batchNumber: "BATCH-AX11", category: "Antibiotic", stockQuantity: 120, reorderLevel: 20, unitPrice: 15, expiryDate: new Date("2027-12-31"), supplierName: "Square Pharmaceuticals" },
      { name: "Cetirizine 10mg (Alatrol)", genericName: "Cetirizine", sku: "MED-0002", batchNumber: "BATCH-CT22", category: "Antihistamine", stockQuantity: 80, reorderLevel: 15, unitPrice: 5, expiryDate: new Date("2027-08-31"), supplierName: "Beximco Pharma" },
      { name: "Salbutamol Inhaler (Azmasol)", genericName: "Salbutamol", sku: "MED-0003", batchNumber: "BATCH-SB33", category: "Bronchodilator", stockQuantity: 45, reorderLevel: 10, unitPrice: 250, expiryDate: new Date("2027-06-30"), supplierName: "Incepta Pharmaceuticals" },
      { name: "Metformin 500mg (Comet)", genericName: "Metformin", sku: "MED-0004", batchNumber: "BATCH-MT44", category: "Antidiabetic", stockQuantity: 200, reorderLevel: 30, unitPrice: 8, expiryDate: new Date("2028-01-31"), supplierName: "Square Pharmaceuticals" },
      { name: "Amlodipine 5mg (Amdocal)", genericName: "Amlodipine", sku: "MED-0005", batchNumber: "BATCH-AM55", category: "Antihypertensive", stockQuantity: 50, reorderLevel: 20, unitPrice: 12, expiryDate: new Date("2027-10-31"), supplierName: "Beximco Pharma" },
    ]);

    // Create appointments (past + upcoming)
    const makeDateFromNow = (daysOffset: number, hour: number) => {
      const d = new Date();
      d.setDate(d.getDate() + daysOffset);
      d.setHours(hour, 0, 0, 0);
      return d;
    };

    const appt1 = await Appointment.create({
      patientId: patient1._id,
      doctorId: doctor1._id,
      createdBy: recUser._id,
      scheduledStart: makeDateFromNow(1, 10),
      scheduledEnd: makeDateFromNow(1, 10.5),
      status: "confirmed",
      reasonForVisit: "Recurring fever and chest cough",
    });

    const appt2 = await Appointment.create({
      patientId: patient2._id,
      doctorId: doctor2._id,
      createdBy: recUser._id,
      scheduledStart: makeDateFromNow(2, 9),
      scheduledEnd: makeDateFromNow(2, 9.5),
      status: "confirmed",
      reasonForVisit: "Skin allergy consultation",
    });

    const appt3 = await Appointment.create({
      patientId: patient3._id,
      doctorId: doctor3._id,
      createdBy: recUser._id,
      scheduledStart: makeDateFromNow(-1, 11),
      scheduledEnd: makeDateFromNow(-1, 11.5),
      status: "completed",
      reasonForVisit: "Chest pressure check-up",
      consultationNotes: "Patient reports occasional chest pressure. ECG normal. Advised lifestyle changes and regular monitoring.",
    });

    const appt4 = await Appointment.create({
      patientId: patient1._id,
      doctorId: doctor1._id,
      createdBy: recUser._id,
      scheduledStart: makeDateFromNow(-7, 10),
      scheduledEnd: makeDateFromNow(-7, 10.5),
      status: "completed",
      reasonForVisit: "General Health Consultation",
      consultationNotes: "BP slightly elevated. Prescribed Amdocal 5mg.",
    });

    // Create prescription for completed appointment
    const prescription = await Prescription.create({
      appointmentId: appt4._id,
      patientId: patient1._id,
      doctorId: doctor1._id,
      status: "routed_to_pharmacy",
      diagnosisNotes: "Stage 1 Hypertension. Prescribed blood pressure regulator.",
      advice: "Low salt diet, walk 30 minutes daily. Recheck BP in 2 weeks.",
      items: [
        {
          medicineId: med5._id,
          medicineName: med5.name,
          dosage: "5mg",
          frequency: "Once daily in the morning",
          durationDays: 30,
          instructions: "Take after breakfast.",
          quantity: 30,
        },
        {
          medicineId: med2._id,
          medicineName: med2.name,
          dosage: "10mg",
          frequency: "Once daily at bedtime",
          durationDays: 14,
          instructions: "Take after dinner.",
          quantity: 14,
        },
      ],
    });

    appt4.prescriptionId = prescription._id;
    appt4.prescriptionSnapshot = {
      diagnosisNotes: prescription.diagnosisNotes,
      items: prescription.items,
      issuedAt: new Date(),
    };
    await appt4.save();

    // Create lab test
    const labTest = await LabTest.create({
      appointmentId: appt4._id,
      patientId: patient1._id,
      doctorId: doctor1._id,
      requestedBy: dUser1._id,
      testName: "Complete Blood Count (CBC)",
      instructions: "Fasting not required.",
      status: "completed",
      resultSummary: "WBC count slightly elevated. Hemoglobin 14.2 g/dL (Normal).",
      resultValues: { wbc: 11.2, hb: 14.2, platelets: 280000 },
      reportFileUrl: "",
      completedAt: new Date(),
      notified: { doctor: true, patient: true },
    });

    appt4.labTestIds = [labTest._id];
    await appt4.save();

    // Create bill in BDT (৳)
    const bill = await Bill.create({
      appointmentId: appt4._id,
      patientId: patient1._id,
      lineItems: [
        {
          category: "consultation",
          description: "General Physician Consultation Fee",
          quantity: 1,
          unitPrice: doctor1.consultationFee,
          amount: doctor1.consultationFee,
          referenceModel: "Appointment",
          referenceId: appt4._id,
        },
        {
          category: "lab",
          description: "Complete Blood Count (CBC)",
          quantity: 1,
          unitPrice: 450,
          amount: 450,
          referenceModel: "LabTest",
          referenceId: labTest._id,
        },
        {
          category: "medicine",
          description: med5.name,
          quantity: 30,
          unitPrice: med5.unitPrice,
          amount: med5.unitPrice * 30,
          referenceModel: "MedicineInventory",
          referenceId: med5._id,
        },
      ],
      subtotal: doctor1.consultationFee + 450 + med5.unitPrice * 30,
      tax: 0,
      discount: 0,
      totalAmount: doctor1.consultationFee + 450 + med5.unitPrice * 30,
      paymentStatus: "pending",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    appt4.billId = bill._id;
    await appt4.save();

    // Create notifications
    await Notification.insertMany([
      {
        recipientUserId: pUser1._id,
        type: "appointment_confirmed",
        title: "Appointment Confirmed",
        message: `Your appointment on ${appt1.scheduledStart.toDateString()} has been confirmed.`,
        metadata: { appointmentId: appt1._id },
      },
      {
        recipientUserId: pUser1._id,
        type: "prescription_ready",
        title: "Prescription Ready",
        message: "Dr. Arif Rahman has issued your digital prescription.",
        metadata: { prescriptionId: prescription._id },
      },
      {
        recipientUserId: pUser1._id,
        type: "lab_report_ready",
        title: "Lab Report Available",
        message: "Your CBC test report is ready for viewing.",
        metadata: { labTestId: labTest._id },
      },
      {
        recipientUserId: pUser1._id,
        type: "bill_generated",
        title: "Bill Generated",
        message: `A bill of ৳${bill.totalAmount.toFixed(2)} has been generated.`,
        metadata: { billId: bill._id },
      },
      {
        recipientUserId: dUser1._id,
        type: "lab_report_ready",
        title: "Lab Report Ready",
        message: "CBC report uploaded for Rahat Ahmed.",
        metadata: { labTestId: labTest._id },
      },
      {
        recipientUserId: pUser2._id,
        type: "appointment_confirmed",
        title: "Appointment Confirmed",
        message: `Your appointment on ${appt2.scheduledStart.toDateString()} is confirmed.`,
        metadata: { appointmentId: appt2._id },
      },
    ]);

    return buildApiSuccess({
      message: "Database seeded successfully with Bangladeshi hospital data!",
      credentials: {
        note: "All accounts use password: Password123!",
        accounts: [
          { role: "Admin", email: "admin@mediconnect.local" },
          { role: "Patient", email: "rahat.patient@mediconnect.local" },
          { role: "Patient", email: "sumaiya.patient@mediconnect.local" },
          { role: "Patient", email: "farhan.patient@mediconnect.local" },
          { role: "Doctor", email: "arif.doctor@mediconnect.local" },
          { role: "Doctor", email: "nusrat.doctor@mediconnect.local" },
          { role: "Doctor", email: "tanvir.doctor@mediconnect.local" },
          { role: "Receptionist", email: "reception@mediconnect.local" },
          { role: "Pharmacist", email: "pharmacy@mediconnect.local" },
          { role: "Lab Technician", email: "lab@mediconnect.local" },
        ],
      },
    });
  } catch (err: any) {
    console.error("Seed error:", err);
    return buildApiError(err?.message || "Failed to seed database", 500);
  }
}
