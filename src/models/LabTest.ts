import mongoose, { Document, Model, Schema } from "mongoose";

export type LabTestStatus =
  | "requested"
  | "sample_collected"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface ILabTest extends Document {
  _id: mongoose.Types.ObjectId;
  appointmentId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  doctorId: mongoose.Types.ObjectId;
  requestedBy: mongoose.Types.ObjectId;
  testName: string;
  instructions: string;
  status: LabTestStatus;
  resultSummary: string;
  resultValues: Record<string, unknown>;
  reportFileUrl: string;
  completedAt: Date | null;
  notified: {
    doctor: boolean;
    patient: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const labTestSchema = new Schema<ILabTest>(
  {
    appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Doctor", required: true, index: true },
    requestedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    testName: { type: String, required: true, trim: true },
    instructions: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: ["requested", "sample_collected", "in_progress", "completed", "cancelled"],
      default: "requested",
      index: true,
    },
    resultSummary: { type: String, trim: true, default: "" },
    resultValues: { type: Schema.Types.Mixed, default: {} },
    reportFileUrl: { type: String, trim: true, default: "" },
    completedAt: { type: Date, default: null },
    notified: {
      doctor: { type: Boolean, default: false },
      patient: { type: Boolean, default: false },
    },
  },
  { timestamps: true, versionKey: false }
);

const LabTest: Model<ILabTest> =
  mongoose.models.LabTest ?? mongoose.model<ILabTest>("LabTest", labTestSchema);

export default LabTest;
