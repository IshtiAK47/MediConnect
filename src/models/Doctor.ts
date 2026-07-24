import mongoose, { Document, Model, Schema } from "mongoose";

export interface IAvailabilitySlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  maxAppointments: number;
}

export interface IDoctor extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  specialization: string;
  department: string;
  licenseNumber: string;
  roomNumber: string;
  consultationFee: number;
  availability: IAvailabilitySlot[];
  bio: string;
  qualifications: string[];
  experience: number;
  createdAt: Date;
  updatedAt: Date;
}

const availabilitySlotSchema = new Schema<IAvailabilitySlot>(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    maxAppointments: { type: Number, default: 10, min: 1 },
  },
  { _id: false }
);

const doctorSchema = new Schema<IDoctor>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    specialization: { type: String, required: true, trim: true },
    department: { type: String, trim: true, default: "" },
    licenseNumber: { type: String, trim: true, unique: true, sparse: true },
    roomNumber: { type: String, trim: true, default: "" },
    consultationFee: { type: Number, default: 0, min: 0 },
    availability: { type: [availabilitySlotSchema], default: [] },
    bio: { type: String, trim: true, default: "" },
    qualifications: [{ type: String, trim: true }],
    experience: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, versionKey: false }
);

doctorSchema.index({ specialization: 1 });
doctorSchema.index({ department: 1 });

const Doctor: Model<IDoctor> =
  mongoose.models.Doctor ?? mongoose.model<IDoctor>("Doctor", doctorSchema);

export default Doctor;
