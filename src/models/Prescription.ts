import mongoose, { Document, Model, Schema } from "mongoose";

export interface IPrescriptionItem {
  medicineId: mongoose.Types.ObjectId;
  medicineName: string;
  dosage: string;
  frequency: string;
  durationDays: number;
  instructions: string;
  quantity: number;
}

export type PrescriptionStatus =
  | "draft"
  | "issued"
  | "routed_to_pharmacy"
  | "dispensed"
  | "cancelled";

export interface IPrescription extends Document {
  _id: mongoose.Types.ObjectId;
  appointmentId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  status: PrescriptionStatus;
  diagnosisNotes: string;
  advice: string;
  items: IPrescriptionItem[];
  dispensedBy: mongoose.Types.ObjectId | null;
  dispensedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const prescriptionItemSchema = new Schema<IPrescriptionItem>(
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

const prescriptionSchema = new Schema<IPrescription>(
  {
    appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
    status: {
      type: String,
      enum: ["draft", "issued", "routed_to_pharmacy", "dispensed", "cancelled"],
      default: "draft",
      index: true,
    },
    diagnosisNotes: { type: String, trim: true, default: "" },
    advice: { type: String, trim: true, default: "" },
    items: { type: [prescriptionItemSchema], default: [] },
    dispensedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    dispensedAt: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

const Prescription: Model<IPrescription> =
  mongoose.models.Prescription ?? mongoose.model<IPrescription>("Prescription", prescriptionSchema);

export default Prescription;
