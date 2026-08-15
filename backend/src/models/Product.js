import mongoose from "mongoose";

const mediaItemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["gradient", "image", "video"], required: true },
    value: { type: String }, // gradient CSS class
    src: { type: String }, // image/video URL — an S3 URL once uploads are wired up
    original: { type: Boolean, default: false }, // marks the primary hero photo
  },
  { _id: false },
);

const sizeQuantitySchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    sizes: { type: [sizeQuantitySchema], default: [] },
    condition: {
      type: String,
      enum: ["Like New", "Excellent", "Good", "Fair"],
      required: true,
    },
    category: {
      type: String,
      enum: ["Basketball", "Running", "Casual", "Skate", "Boots", "Football"],
      required: true,
    },
    colorway: { type: String, trim: true },
    gender: { type: String, enum: ["Men", "Women", "Unisex"], default: "Unisex" },
    description: { type: String, default: "" },
    details: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    isVisible: { type: Boolean, default: true },
    media: { type: [mediaItemSchema], default: [] },
  },
  { timestamps: true },
);

productSchema.index({ name: "text", brand: "text", colorway: "text" });

export default mongoose.model("Product", productSchema);
