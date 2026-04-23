import type { Order, OrderDetail } from "../types/order";

export async function getOrders(): Promise<Order[]> {
  const res = await fetch("/data/orders.json");
  if (!res.ok) throw new Error("Failed to fetch orders");
  return res.json() as Promise<Order[]>;
}

export async function getOrderById(id: string): Promise<OrderDetail> {
  const res = await fetch("/data/orderDetails.json");
  if (!res.ok) throw new Error("Failed to fetch order details");
  const all = (await res.json()) as OrderDetail[];
  const order = all.find((o) => o.id === id);
  if (!order) throw new Error(`Order ${id} not found`);
  return order;
}
