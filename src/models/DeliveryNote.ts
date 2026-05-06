import mongoose, { Schema, type Types } from "mongoose";

const workerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    hours: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

export interface IDeliveryNote {
  user: Types.ObjectId;
  company: Types.ObjectId;
  client: Types.ObjectId;
  project: Types.ObjectId;
  format: "material" | "hours";
  description: string;
  workDate: Date;
  material: string;
  quantity: number;
  unit: string;
  hours: number;
  workers: { name: string; hours: number }[];
  signed: boolean;
  signedAt: Date | null;
  signatureData: string;
  pdfPath: string;
  deleted: boolean;
}

const deliveryNoteSchema = new Schema<IDeliveryNote>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true },
    project: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    format: { type: String, enum: ["material", "hours"], required: true },
    description: { type: String, trim: true, default: "" },
    workDate: { type: Date, required: true },
    material: { type: String, trim: true, default: "" },
    quantity: { type: Number, min: 0, default: 0 },
    unit: { type: String, trim: true, default: "" },
    hours: { type: Number, min: 0, default: 0 },
    workers: { type: [workerSchema], default: [] },
    signed: { type: Boolean, default: false },
    signedAt: { type: Date, default: null },
    signatureData: { type: String, default: "" },
    pdfPath: { type: String, default: "" },
    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

deliveryNoteSchema.index({ company: 1, deleted: 1, createdAt: -1 });
deliveryNoteSchema.index({ company: 1, project: 1, workDate: -1 });
deliveryNoteSchema.index({ company: 1, client: 1, workDate: -1 });
deliveryNoteSchema.index({ company: 1, signed: 1, workDate: -1 });

export const DeliveryNote = mongoose.model<IDeliveryNote>("DeliveryNote", deliveryNoteSchema);
