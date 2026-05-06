import mongoose, { Schema, type HydratedDocument, type Types } from "mongoose";

export interface IUser {
  email: string;
  password: string;
  name: string;
  lastName: string;
  nif: string;
  role: "admin" | "guest";
  status: "pending" | "verified";
  verificationCode: string;
  verificationAttempts: number;
  company: Types.ObjectId | null;
  address: {
    street: string;
    number: string;
    postal: string;
    city: string;
    province: string;
  };
  refreshToken: string;
  deleted: boolean;
}

export type IUserDocument = HydratedDocument<IUser>;

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    name: { type: String, trim: true, default: "" },
    lastName: { type: String, trim: true, default: "" },
    nif: { type: String, trim: true, default: "" },
    role: { type: String, enum: ["admin", "guest"], default: "admin" },
    status: { type: String, enum: ["pending", "verified"], default: "pending" },
    verificationCode: { type: String, default: "" },
    verificationAttempts: { type: Number, default: 3 },
    company: { type: Schema.Types.ObjectId, ref: "Company", default: null },
    address: {
      street: { type: String, trim: true, default: "" },
      number: { type: String, trim: true, default: "" },
      postal: { type: String, trim: true, default: "" },
      city: { type: String, trim: true, default: "" },
      province: { type: String, trim: true, default: "" }
    },
    refreshToken: { type: String, default: "" },
    deleted: { type: Boolean, default: false }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true }
  }
);

userSchema.virtual("fullName").get(function fullName(this: IUserDocument) {
  return `${this.name || ""} ${this.lastName || ""}`.trim();
});

userSchema.index({ company: 1 });
userSchema.index({ status: 1 });
userSchema.index({ role: 1 });

export const User = mongoose.model<IUser>("User", userSchema);
