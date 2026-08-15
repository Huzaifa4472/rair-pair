import "dotenv/config";
import mongoose from "mongoose";
import Product from "../src/models/Product.js";

function parseSizes(raw) {
  const parts = raw.split(",").map((s) => s.trim());
  const prefix = parts[0].match(/^([A-Za-z]+)/)?.[1] ?? "";
  return parts.map((part) => {
    const size = /^[A-Za-z]/.test(part) ? part : `${prefix} ${part}`.trim();
    return { size, quantity: 1 };
  });
}

const legacyProducts = [
  {
    slug: "adidas-ultraboost-winter-rdy",
    name: "Adidas UltraBoost Winter RDY",
    brand: "Adidas",
    price: 18500,
    originalPrice: 25000,
    size: "EU 44",
    condition: "Excellent",
    category: "Running",
    colorway: "Core Black / Grey",
    gender: "Men",
    description:
      "Original Adidas UltraBoost Winter RDY men's running shoes in excellent Premium+ condition. Engineered with Winter.RDY technology, responsive Boost cushioning, and enhanced weather protection to keep your feet warm, dry, and comfortable during cold-weather runs.",
    details: ["100% Original", "Premium+ Condition", "Winter.RDY Weather Protection", "Boost Cushioning"],
    featured: true,
    media: [
      { type: "video", src: "/products/2/vid.mp4" },
      { type: "image", src: "/products/2/originalImg.jpeg", original: true },
    ],
  },
  {
    slug: "adidas-indoor-ace-16-3",
    name: "Adidas Indoor Ace 16.3",
    brand: "Adidas",
    price: 5000,
    originalPrice: 8750,
    size: "EU 42, 42.5",
    condition: "Like New",
    category: "Football",
    colorway: "Solar Yellow / Black",
    gender: "Men",
    description:
      "Original Adidas Indoor Ace 16.3 men's football shoes in like-new condition (9.5/10). Built for indoor play with a durable synthetic upper, excellent grip, and lightweight comfort for quick movement and ball control.",
    details: ["100% Original", "Condition: 9.5/10", "Indoor Football Shoe", "Excellent Grip & Comfort"],
    featured: false,
    media: [
      { type: "video", src: "/products/4/vid.mp4" },
      { type: "image", src: "/products/4/originalImg.jpeg", original: true },
    ],
  },
  {
    slug: "adidas-predator-19-1-tr",
    name: "Adidas Predator 19.1 TR",
    brand: "Adidas",
    price: 12500,
    originalPrice: 18500,
    size: "EU 43",
    condition: "Excellent",
    category: "Football",
    colorway: "Bold Blue / Active Red",
    gender: "Men",
    description:
      "Original Adidas Predator 19.1 TR men's football trainers in excellent premium condition. Built with a supportive knit upper and responsive Boost cushioning, they're designed for superior comfort, traction, and performance on and off the pitch.",
    details: ["100% Original", "Premium Condition", "Boost Cushioning", "Football Training Shoe"],
    featured: true,
    media: [
      { type: "video", src: "/products/5/vid.mp4" },
      { type: "image", src: "/products/5/originalImg.jpeg", original: true },
    ],
  },
  {
    slug: "adidas-neo-easy-vulc-2-0",
    name: "Adidas Neo Easy Vulc 2.0",
    brand: "Adidas",
    price: 8500,
    originalPrice: 12500,
    size: "EU 42",
    condition: "Excellent",
    category: "Casual",
    colorway: "White / Black",
    gender: "Men",
    description:
      "Original Adidas Neo Easy Vulc 2.0 men's sneakers in excellent premium condition. Featuring a clean vulcanized design with a durable canvas upper and comfortable cushioning, they're perfect for everyday casual wear.",
    details: ["100% Original", "Premium Condition", "Vulcanized Rubber Sole", "Comfortable Everyday Wear"],
    featured: false,
    media: [
      { type: "video", src: "/products/6/vid.mp4" },
      { type: "image", src: "/products/6/originalImg.jpeg", original: true },
    ],
  },
  {
    slug: "adidas-nario-move",
    name: "Adidas Women's Nario Move",
    brand: "Adidas",
    price: 6000,
    originalPrice: 9500,
    size: "EU 38, 39",
    condition: "Excellent",
    category: "Running",
    colorway: "Black / White",
    gender: "Women",
    description:
      "Original Adidas Women's Nario Move running shoes in excellent Premium+ condition. Designed with a breathable upper and lightweight cushioning, these shoes provide lasting comfort for running, walking, workouts, and everyday wear.",
    details: ["100% Original", "Premium+ Condition", "Lightweight Running Shoe", "Breathable & Comfortable"],
    featured: true,
    media: [
      { type: "video", src: "/products/7/vid.mp4" },
      { type: "image", src: "/products/7/originalImg.jpeg", original: true },
    ],
  },
  {
    slug: "adidas-ultraboost-21",
    name: "Adidas Ultraboost 21",
    brand: "Adidas",
    price: 8750,
    originalPrice: 12500,
    size: "EU 38",
    condition: "Excellent",
    category: "Running",
    colorway: "Core Black",
    gender: "Women",
    description:
      "Original Adidas Ultraboost 21 Women's running shoes in excellent premium condition. Featuring responsive Boost cushioning and a breathable Primeknit upper, these shoes deliver exceptional comfort for running, training, and everyday wear.",
    details: ["100% Original", "Premium Condition", "Boost Cushioning", "Breathable Primeknit Upper"],
    featured: false,
    media: [
      { type: "video", src: "/products/8/vid.mp4" },
      { type: "image", src: "/products/8/originalImg.jpeg", original: true },
    ],
  },
  {
    slug: "adidas-ozelle-cloudfoam",
    name: "Adidas Ozelle Cloudfoam",
    brand: "Adidas",
    price: 5000,
    originalPrice: 9500,
    size: "EU 37",
    condition: "Excellent",
    category: "Running",
    colorway: "Beige",
    gender: "Women",
    description:
      "Original Adidas Ozelle Cloudfoam Women's running shoes in excellent Premium+ condition. Featuring Cloudfoam cushioning for exceptional comfort and a modern sporty design, perfect for daily wear, walking, or running.",
    details: ["100% Original", "Premium+ Condition", "Cloudfoam Cushioning", "Lightweight & Comfortable"],
    featured: false,
    media: [
      { type: "video", src: "/products/9/vid.mp4" },
      { type: "image", src: "/products/9/originalImg.jpeg", original: true },
    ],
  },
  {
    slug: "adidas-edge-lux-4-black",
    name: "Edge Lux 4",
    brand: "Adidas",
    price: 6000,
    originalPrice: 8750,
    size: "EU 38",
    condition: "Excellent",
    category: "Running",
    colorway: "Grey / Silver Metallic",
    gender: "Women",
    description:
      "Original Adidas Edge Lux 4 running shoes in premium condition. Lightweight, comfortable, and ideal for everyday runs or casual wear.",
    details: ["100% Original", "Premium+ Condition", "Lightweight Running Shoe", "Clean & Ready to Wear"],
    featured: true,
    media: [
      { type: "video", src: "/products/1/vid.mp4" },
      { type: "image", src: "/products/1/originalImg.jpeg", original: true },
    ],
  },
];

await mongoose.connect(process.env.MONGODB_URI);

let created = 0;
let skipped = 0;

for (const { size, ...rest } of legacyProducts) {
  const exists = await Product.findOne({ slug: rest.slug });
  if (exists) {
    console.log(`skip (already exists): ${rest.slug}`);
    skipped++;
    continue;
  }
  await Product.create({ ...rest, sizes: parseSizes(size), isVisible: true });
  console.log(`created: ${rest.slug}`);
  created++;
}

console.log(`\nDone. Created ${created}, skipped ${skipped} (already in DB).`);
await mongoose.disconnect();
