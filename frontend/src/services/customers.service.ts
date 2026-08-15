import { apiRequest } from "./http";
import { toOrder, type ApiOrder, type Order } from "./orders.service";

export interface CustomerSummary {
  email: string;
  name: string;
  phone: string;
  city: string;
  lastOrderDate: string;
  orderCount: number;
  totalSpent: number;
}

export interface CustomerDetail {
  name: string;
  email: string;
  phone: string;
  city: string;
  orderCount: number;
  totalSpent: number;
  orders: Order[];
}

type ApiCustomerDetail = Omit<CustomerDetail, "orders"> & { orders: ApiOrder[] };

export const customersService = {
  list(search?: string) {
    const qs = search ? `?search=${encodeURIComponent(search)}` : "";
    return apiRequest<CustomerSummary[]>(`/customers${qs}`);
  },

  async get(email: string): Promise<CustomerDetail> {
    const doc = await apiRequest<ApiCustomerDetail>(`/customers/${encodeURIComponent(email)}`);
    return { ...doc, orders: doc.orders.map(toOrder) };
  },
};
