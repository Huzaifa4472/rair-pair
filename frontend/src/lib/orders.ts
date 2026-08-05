import { getProductById } from "@/lib/products";

export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered";
export type PaymentMethod = "bank" | "cod";

export type Order = {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  date: string;
  items: { productId: string; quantity: number }[];
  status: OrderStatus;
  payment: PaymentMethod;
};

export const orderStatuses: OrderStatus[] = ["Pending", "Processing", "Shipped", "Delivered"];

export const orderStatusStyles: Record<OrderStatus, string> = {
  Pending: "bg-brown text-cream",
  Processing: "bg-secondary text-cream",
  Shipped: "bg-olive text-cream",
  Delivered: "bg-forest text-cream",
};

// Sample orders for preview — no orders backend exists yet, wire this up to
// a real orders table/API and drop the seed data below.
export const sampleOrders: Order[] = [
  {
    id: "RP-482913",
    customerName: "Ayesha Khan",
    email: "ayesha.khan@example.com",
    phone: "+92 300 1234567",
    city: "Lahore",
    date: "2026-08-03",
    items: [{ productId: "3", quantity: 1 }],
    status: "Delivered",
    payment: "bank",
  },
  {
    id: "RP-118204",
    customerName: "Bilal Ahmed",
    email: "bilal.ahmed@example.com",
    phone: "+92 301 2345678",
    city: "Karachi",
    date: "2026-08-02",
    items: [{ productId: "5", quantity: 1 }, { productId: "9", quantity: 1 }],
    status: "Shipped",
    payment: "cod",
  },
  {
    id: "RP-903471",
    customerName: "Hassan Raza",
    email: "hassan.raza@example.com",
    phone: "+92 321 3456789",
    city: "Islamabad",
    date: "2026-08-01",
    items: [{ productId: "7", quantity: 1 }],
    status: "Processing",
    payment: "bank",
  },
  {
    id: "RP-267358",
    customerName: "Zara Malik",
    email: "zara.malik@example.com",
    phone: "+92 333 4567890",
    city: "Faisalabad",
    date: "2026-07-30",
    items: [{ productId: "4", quantity: 2 }],
    status: "Delivered",
    payment: "cod",
  },
  {
    id: "RP-745129",
    customerName: "Omar Farooq",
    email: "omar.farooq@example.com",
    phone: "+92 302 5678901",
    city: "Lahore",
    date: "2026-07-29",
    items: [{ productId: "8", quantity: 1 }],
    status: "Pending",
    payment: "bank",
  },
  {
    id: "RP-390862",
    customerName: "Sana Iqbal",
    email: "sana.iqbal@example.com",
    phone: "+92 345 6789012",
    city: "Multan",
    date: "2026-07-27",
    items: [{ productId: "10", quantity: 1 }, { productId: "6", quantity: 1 }],
    status: "Delivered",
    payment: "bank",
  },
  {
    id: "RP-651047",
    customerName: "Usman Tariq",
    email: "usman.tariq@example.com",
    phone: "+92 315 7890123",
    city: "Karachi",
    date: "2026-07-25",
    items: [{ productId: "6", quantity: 1 }],
    status: "Shipped",
    payment: "cod",
  },
  {
    id: "RP-582930",
    customerName: "Mahnoor Sheikh",
    email: "mahnoor.sheikh@example.com",
    phone: "+92 322 8901234",
    city: "Rawalpindi",
    date: "2026-07-22",
    items: [{ productId: "9", quantity: 1 }],
    status: "Delivered",
    payment: "bank",
  },
  // A second order from an existing customer, so the customer list has
  // someone with more than one purchase to show off repeat-buyer stats.
  {
    id: "RP-224187",
    customerName: "Ayesha Khan",
    email: "ayesha.khan@example.com",
    phone: "+92 300 1234567",
    city: "Lahore",
    date: "2026-06-14",
    items: [{ productId: "10", quantity: 1 }],
    status: "Delivered",
    payment: "cod",
  },
];

export function orderTotal(order: Order) {
  return order.items.reduce((sum, item) => {
    const product = getProductById(item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
