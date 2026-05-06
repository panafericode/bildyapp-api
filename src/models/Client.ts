import mongoose, { Schema, type Types } from "mongoose";

const addressSchema = new Schema(
  {
    street: { type: String, trim: true, default: "" },
    number: { type: String, trim: true, default: "" },
    postal: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "" },
    province: { type: String, trim: true, default: "" }
  },
  { _id: false }
);

export interface IClient {
  user: Types.ObjectId;
  company: Types.ObjectId;
  name: string;
  cif: string;
  email: string;
  phone: string;
  address: {
    street: string;
    number: string;
    postal: string;
    city: string;
    province: string;
  };
  deleted: boolean;
}

const clientSchema = new Schema<IClient>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    name: { type: String, required: true, trim: true },
    cif: { type: String, required: true, trim: true, uppercase: true },
    email: { type: String, trim: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    address: { type: addressSchema, default: () => ({}) },
    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

clientSchema.index({ company: 1, cif: 1 }, { unique: true });
clientSchema.index({ company: 1, deleted: 1, createdAt: -1 });
clientSchema.index({ company: 1, name: 1 });

export const Client = mongoose.model<IClient>("Client", clientSchema);
