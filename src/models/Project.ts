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

export interface IProject {
  user: Types.ObjectId;
  company: Types.ObjectId;
  client: Types.ObjectId;
  name: string;
  projectCode: string;
  address: {
    street: string;
    number: string;
    postal: string;
    city: string;
    province: string;
  };
  email: string;
  notes: string;
  active: boolean;
  deleted: boolean;
}

const projectSchema = new Schema<IProject>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    company: { type: Schema.Types.ObjectId, ref: "Company", required: true },
    client: { type: Schema.Types.ObjectId, ref: "Client", required: true },
    name: { type: String, required: true, trim: true },
    projectCode: { type: String, required: true, trim: true, uppercase: true },
    address: { type: addressSchema, default: () => ({}) },
    email: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    active: { type: Boolean, default: true },
    deleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

projectSchema.index({ company: 1, projectCode: 1 }, { unique: true });
projectSchema.index({ company: 1, deleted: 1, createdAt: -1 });
projectSchema.index({ company: 1, client: 1, deleted: 1 });
projectSchema.index({ company: 1, name: 1 });

export const Project = mongoose.model<IProject>("Project", projectSchema);
