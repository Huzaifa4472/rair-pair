import { apiRequest } from "./http";

export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered";
export type PaymentMethod = "bank" | "cod";

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  size: string;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address?: string;
  items: OrderItem[];
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  payment: PaymentMethod;
  voucherCode?: string;
  createdAt: string;
}

export type ApiOrder = Omit<Order, "id"> & { _id: string };

export function toOrder(doc: ApiOrder): Order {
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}

export interface OrderFilters {
  status?: string;
  search?: string;
}

function toQueryString(filters: OrderFilters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.set("status", filters.status);
  if (filters.search) params.set("search", filters.search);
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export interface CreateOrderInput {
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address?: string;
  items: { productId: string; quantity: number; size: string }[];
  payment: PaymentMethod;
  voucherCode?: string;
}

export const ordersService = {
  async list(filters?: OrderFilters) {
    const docs = await apiRequest<ApiOrder[]>(`/orders${toQueryString(filters)}`);
    return docs.map(toOrder);
  },

  /** Order history for the logged-in customer, newest first. */
  async mine() {
    const docs = await apiRequest<ApiOrder[]>("/orders/mine");
    return docs.map(toOrder);
  },

  async get(id: string) {
    const doc = await apiRequest<ApiOrder>(`/orders/${id}`);
    return toOrder(doc);
  },

  async create(input: CreateOrderInput) {
    const doc = await apiRequest<ApiOrder>("/orders", { method: "POST", body: input });
    return toOrder(doc);
  },

  async updateStatus(id: string, status: OrderStatus) {
    const doc = await apiRequest<ApiOrder>(`/orders/${id}/status`, {
      method: "PATCH",
      body: { status },
    });
    return toOrder(doc);
  },
};
