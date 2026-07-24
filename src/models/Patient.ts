import mongoose, { Document, Model, Schema } from "mongoose";

export interface IMedicalHistoryEntry {
  condition: string;
  diagnosedAt: Date | null;
  status: "active" | "resolved" | "monitoring";
  notes: string;
}

export interface IPatient extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  dateOfBirth: Date;
  gender: "male" | "female" | "other" | "prefer_not_to_say";
  bloodGroup: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  allergies: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  medicalHistory: IMedicalHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const medicalHistoryEntrySchema = new Schema<IMedicalHistoryEntry>(
  {
    condition: { type: String, required: true, trim: true },
    diagnosedAt: { type: Date, default: null },
    status: { type: String, enum: ["active", "resolved", "monitoring"], default: "active" },
    notes: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const patientSchema = new Schema<IPatient>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    dateOfBirth: { type: Date, required: true },
    gender: {
      type: String,
      enum: ["male", "female", "other", "prefer_not_to_say"],
      default: "prefer_not_to_say",
    },
    bloodGroup: { type: String, trim: true, default: "" },
    address: {
      line1: { type: String, trim: true, default: "" },
      line2: { type: String, trim: true, default: "" },
      city: { type: String, trim: true, default: "" },
      state: { type: String, trim: true, default: "" },
      postalCode: { type: String, trim: true, default: "" },
      country: { type: String, trim: true, default: "" },
    },
    allergies: [{ type: String, trim: true }],
    emergencyContact: {
      name: { type: String, trim: true, default: "" },
      relationship: { type: String, trim: true, default: "" },
      phone: { type: String, trim: true, default: "" },
    },
    medicalHistory: { type: [medicalHistoryEntrySchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

patientSchema.index({ "address.city": 1 });

const Patient: Model<IPatient> =
  mongoose.models.Patient ?? mongoose.model<IPatient>("Patient", patientSchema);

export default Patient;
