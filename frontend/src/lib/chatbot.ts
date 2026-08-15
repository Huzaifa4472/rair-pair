import type { Product } from "@/lib/products";

export type ChatMessage = {
  role: "user" | "bot";
  text: string;
  products?: Product[];
};

export const initialBotMessage: ChatMessage = {
  role: "bot",
  text: "Hey! I'm the Rare Pair assistant. Ask me about sizing, shipping, authenticity, discount codes — or ask if we've got a specific pair, category, or size in stock.",
};

/** Product name fields already include the brand for most listings — avoid "Adidas Adidas X". */
export function productLabel(p: Product): string {
  return p.name.toLowerCase().startsWith(p.brand.toLowerCase())
    ? p.name
    : `${p.brand} ${p.name}`;
}
