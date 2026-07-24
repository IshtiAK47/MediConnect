import mongoose, { Document, Model, Schema } from "mongoose";

export type NotificationType =
  | "appointment_confirmed"
  | "appointment_cancelled"
  | "appointment_reminder"
  | "prescription_ready"
  | "prescription_dispensed"
  | "lab_report_ready"
  | "bill_generated"
  | "bill_paid"
  | "general";

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId;
  recipientUserId: mongoose.Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  metadata: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipientUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: [
        "appointment_confirmed",
        "appointment_cancelled",
        "appointment_reminder",
        "prescription_ready",
        "prescription_dispensed",
        "lab_report_ready",
        "bill_generated",
        "bill_paid",
        "general",
      ],
      required: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    isRead: { type: Boolean, default: false, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, versionKey: false }
);

notificationSchema.index({ recipientUserId: 1, isRead: 1, createdAt: -1 });

const Notification: Model<INotification> =
  mongoose.models.Notification ?? mongoose.model<INotification>("Notification", notificationSchema);

export default Notification;
