import mongoose, { Document, Model, Schema } from "mongoose";

export interface IMedicineInventory extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  genericName: string;
  sku: string;
  batchNumber: string;
  category: string;
  stockQuantity: number;
  reorderLevel: number;
  unitPrice: number;
  expiryDate: Date;
  supplierName: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const medicineInventorySchema = new Schema<IMedicineInventory>(
  {
    name: { type: String, required: true, trim: true, index: true },
    genericName: { type: String, trim: true, default: "" },
    sku: { type: String, required: true, unique: true, trim: true, index: true },
    batchNumber: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "General" },
    stockQuantity: { type: Number, required: true, min: 0, default: 0 },
    reorderLevel: { type: Number, default: 10, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    expiryDate: { type: Date, required: true },
    supplierName: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

medicineInventorySchema.index({ name: "text", genericName: "text" });

const MedicineInventory: Model<IMedicineInventory> =
  mongoose.models.MedicineInventory ??
  mongoose.model<IMedicineInventory>("MedicineInventory", medicineInventorySchema);

export default MedicineInventory;
