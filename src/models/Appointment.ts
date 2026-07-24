import mongoose, { Document, Model, Schema } from "mongoose";

export interface IAppointmentPrescriptionItem {
  medicineId: mongoose.Types.ObjectId;
  medicineName: string;
  dosage: string;
  frequency: string;
  durationDays: number;
  instructions: string;
  quantity: number;
}

export interface IEmbeddedPrescription {
  diagnosisNotes: string;
  items: IAppointmentPrescriptionItem[];
  issuedAt: Date | null;
}

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "in_consultation"
  | "completed"
  | "cancelled"
  | "no_show";

export interface IAppointment extends Document {
  _id: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  scheduledStart: Date;
  scheduledEnd: Date;
  status: AppointmentStatus;
  reasonForVisit: string;
  consultationNotes: string;
  prescriptionSnapshot: IEmbeddedPrescription | null;
  prescriptionId: mongoose.Types.ObjectId | null;
  labTestIds: mongoose.Types.ObjectId[];
  billId: mongoose.Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const prescriptionItemSchema = new Schema<IAppointmentPrescriptionItem>(
  {
    medicineId: { type: Schema.Types.ObjectId, ref: "MedicineInventory", required: true },
    medicineName: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    frequency: { type: String, required: true, trim: true },
    durationDays: { type: Number, required: true, min: 1 },
    instructions: { type: String, trim: true, default: "" },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const embeddedPrescriptionSchema = new Schema<IEmbeddedPrescription>(
  {
    diagnosisNotes: { type: String, trim: true, default: "" },
    items: { type: [prescriptionItemSchema], default: [] },
    issuedAt: { type: Date, default: null },
  },
  { _id: false }
);

const appointmentSchema = new Schema<IAppointment>(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    scheduledStart: { type: Date, required: true, index: true },
    scheduledEnd: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "checked_in", "in_consultation", "completed", "cancelled", "no_show"],
      default: "pending",
      index: true,
    },
    reasonForVisit: { type: String, trim: true, default: "" },
    consultationNotes: { type: String, trim: true, default: "" },
    prescriptionSnapshot: { type: embeddedPrescriptionSchema, default: null },
    prescriptionId: { type: Schema.Types.ObjectId, ref: "Prescription", default: null, index: true },
    labTestIds: [{ type: Schema.Types.ObjectId, ref: "LabTest" }],
    billId: { type: Schema.Types.ObjectId, ref: "Bill", default: null, index: true },
  },
  { timestamps: true, versionKey: false }
);

appointmentSchema.index({ patientId: 1, scheduledStart: -1 });
appointmentSchema.index({ doctorId: 1, scheduledStart: 1 });

const Appointment: Model<IAppointment> =
  mongoose.models.Appointment ?? mongoose.model<IAppointment>("Appointment", appointmentSchema);

export default Appointment;
