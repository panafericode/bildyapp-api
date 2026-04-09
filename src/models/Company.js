import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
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

export const Company = mongoose.model("Company", companySchema);
