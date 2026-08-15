import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, required: true, trim: true },
    status: { type: String, enum: ["New", "Replied"], default: "New" },
    reply: { type: String, trim: true },
    repliedAt: { type: Date },
  },
  { timestamps: true },
);

export default mongoose.model("ContactMessage", contactMessageSchema);
