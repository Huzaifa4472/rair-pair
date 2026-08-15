import { apiRequest } from "./http";
import type { Product } from "@/lib/products";

export interface ChatReply {
  text: string;
  products?: Product[];
}

type ApiChatProduct = Omit<Product, "id"> & { _id: string };
type ApiChatReply = { text: string; products?: ApiChatProduct[] };

function toProduct(doc: ApiChatProduct): Product {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export const chatbotService = {
  async ask(message: string): Promise<ChatReply> {
    const reply = await apiRequest<ApiChatReply>("/chatbot", { method: "POST", body: { message } });
    return { text: reply.text, products: reply.products?.map(toProduct) };
  },
};
