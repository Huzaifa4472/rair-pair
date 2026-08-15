import { apiRequest } from "./http";

export type ContactStatus = "New" | "Replied";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: ContactStatus;
  reply?: string;
  repliedAt?: string;
  createdAt: string;
}

type ApiContactMessage = Omit<ContactMessage, "id"> & { _id: string };

function toContactMessage(doc: ApiContactMessage): ContactMessage {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export interface SubmitContactInput {
  name: string;
  email: string;
  message: string;
}

export const contactService = {
  submit(input: SubmitContactInput) {
    return apiRequest<null>("/contact", { method: "POST", body: input });
  },

  async list(status?: string) {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    const docs = await apiRequest<ApiContactMessage[]>(`/contact${qs}`);
    return docs.map(toContactMessage);
  },

  async reply(id: string, reply: string) {
    const doc = await apiRequest<ApiContactMessage>(`/contact/${id}/reply`, {
      method: "POST",
      body: { reply },
    });
    return toContactMessage(doc);
  },
};
