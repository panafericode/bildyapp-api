import mongoose, { Schema, type Types } from "mongoose";

export interface ICompany {
  owner?: Types.ObjectId;
  name: string;
  cif: string;
  address: {
    street: string;
    number: string;
    postal: string;
    city: string;
    province: string;
  };
  logo: string;
  isFreelance: boolean;
  deleted: boolean;
}

const companySchema = new Schema<ICompany>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true },
    cif: { type: String, required: true, trim: true },
    address: {
      street: { type: String, trim: true, default: "" },
      number: { type: String, trim: true, default: "" },
      postal: { type: String, trim: true, default: "" },
      city: { type: String, trim: true, default: "" },
      province: { type: String, trim: true, default: "" }
    },
    logo: { type: String, default: "" },
    isFreelance: { type: Boolean, default: false },
    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

companySchema.index({ cif: 1 }, { unique: true });

export const Company = mongoose.model<ICompany>("Company", companySchema);
