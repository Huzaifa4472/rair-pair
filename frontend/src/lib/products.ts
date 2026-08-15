export type Condition = "Like New" | "Excellent" | "Good" | "Fair";
export type Gender = "Men" | "Women" | "Unisex";

export type MediaItem =
  | { type: "gradient"; value: string }
  | { type: "image"; src: string; original?: boolean }
  | { type: "video"; src: string };

export interface SizeQuantity {
  size: string;
  quantity: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  sizes: SizeQuantity[];
  condition: Condition;
  category: "Basketball" | "Running" | "Casual" | "Skate" | "Boots" | "Football";
  colorway: string;
  gender: Gender;
  description: string;
  details: string[];
  featured?: boolean;
  isVisible: boolean;
  media?: MediaItem[];
}

export function formatPrice(amount: number): string {
  return `PKR ${amount.toLocaleString("en-US")}`;
}

// Shown when a product has no photos/video yet — not product data, just a
// shared decorative fallback.
const DEFAULT_MEDIA: MediaItem[] = [
  { type: "gradient", value: "bg-gradient-to-br from-[#D46A2D] via-[#6E5843] to-[#1E3028]" },
  { type: "gradient", value: "bg-gradient-to-tr from-[#1E3028] via-[#6E5843] to-[#D46A2D]" },
  { type: "gradient", value: "bg-gradient-to-b from-[#D46A2D] via-[#294234] to-[#262626]" },
];

export function getProductMedia(product: Product): MediaItem[] {
  return product.media?.length ? product.media : DEFAULT_MEDIA;
}

export function totalQuantity(product: Product): number {
  return product.sizes.reduce((sum, s) => sum + s.quantity, 0);
}

export function formatSizes(product: Product): string {
  return product.sizes.map((s) => s.size).join(", ");
}

export const categories = [
  "All",
  "Basketball",
  "Running",
  "Casual",
  "Football",
  "Skate",
  "Boots",
] as const;
