import mongoose from "mongoose";

const voucherSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percentage", "fixed"], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrderValue: { type: Number, default: null },
    maxUses: { type: Number, default: null },
    usedCount: { type: Number, default: 0 },
    expiresAt: { type: Date, default: null },
    active: { type: Boolean, default: true },
    description: { type: String, default: "" },
    firstOrderOnly: { type: Boolean, default: false },
  },
  { timestamps: true },
);

voucherSchema.methods.getStatus = function getStatus() {
  if (!this.active) return "Disabled";
  if (this.expiresAt && this.expiresAt < new Date()) return "Expired";
  if (this.maxUses !== null && this.usedCount >= this.maxUses) return "Expired";
  return "Active";
};

export default mongoose.model("Voucher", voucherSchema);
