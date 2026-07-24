import mongoose, { Document, Model, Schema } from "mongoose";

export type BillPaymentStatus = "pending" | "paid" | "partially_paid" | "cancelled" | "refunded";

export interface IBillLineItem {
  category: "consultation" | "medicine" | "lab" | "other";
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  referenceModel?: string;
  referenceId?: mongoose.Types.ObjectId;
}

export interface IBill extends Document {
  _id: mongoose.Types.ObjectId;
  appointmentId: mongoose.Types.ObjectId;
  patientId: mongoose.Types.ObjectId;
  lineItems: IBillLineItem[];
  subtotal: number;
  tax: number;
  discount: number;
  totalAmount: number;
  paymentStatus: BillPaymentStatus;
  paymentMethod: string;
  paidAt: Date | null;
  dueDate: Date | null;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const lineItemSchema = new Schema<IBillLineItem>(
  {
    category: {
      type: String,
      enum: ["consultation", "medicine", "lab", "other"],
      required: true,
    },
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    referenceModel: { type: String, trim: true },
    referenceId: { type: Schema.Types.ObjectId },
  },
  { _id: false }
);

const billSchema = new Schema<IBill>(
  {
    appointmentId: { type: Schema.Types.ObjectId, ref: "Appointment", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    lineItems: { type: [lineItemSchema], default: [] },
    subtotal: { type: Number, required: true, min: 0 },
    tax: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "partially_paid", "cancelled", "refunded"],
      default: "pending",
      index: true,
    },
    paymentMethod: { type: String, trim: true, default: "" },
    paidAt: { type: Date, default: null },
    dueDate: { type: Date, default: null },
    notes: { type: String, trim: true, default: "" },
  },
  { timestamps: true, versionKey: false }
);

const Bill: Model<IBill> =
  mongoose.models.Bill ?? mongoose.model<IBill>("Bill", billSchema);

export default Bill;
