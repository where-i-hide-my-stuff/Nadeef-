import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { ServiceSchema, StatusSchema, type Status } from "@/shared/domain";
import { ORDERS_KEY } from "@/shared/lib/storage-keys";
import { readJson, writeJson } from "@/shared/lib/storage";
import { supabase } from "@/shared/lib/supabase";
import { OrderSchema, type NewOrder, type Order } from "./schema";

export type OrdersApi = {
  list(): Promise<Order[]>;
  add(order: NewOrder, total: number): Promise<void>;
  update(id: string, order: NewOrder, total: number): Promise<void>;
  setStatus(id: string, status: Status): Promise<void>;
};

const StoredOrders = z.array(OrderSchema);
const read = (): Order[] => readJson(ORDERS_KEY, StoredOrders, []);
const newCode = () => "N-" + Math.random().toString(36).slice(2, 8).toUpperCase();
const stamp = (status: Status) => (status === "picked" ? { pickedAt: new Date().toISOString() } : {});

const local: OrdersApi = {
  async list() { return read(); },
  async add(order, total) { writeJson(ORDERS_KEY, [{ ...order, id: newCode(), status: "received", total }, ...read()]); },
  async update(id, order, total) { writeJson(ORDERS_KEY, read().map(o => (o.id === id ? { ...o, ...order, total } : o))); },
  async setStatus(id, status) { writeJson(ORDERS_KEY, read().map(o => (o.id === id ? { ...o, status, ...stamp(status) } : o))); },
};

const RowSchema = z.object({
  code: z.string(), name: z.string(), phone: z.string(), service: ServiceSchema, qty: z.number(), note: z.string(),
  status: StatusSchema, due: z.string(), total: z.coerce.number(), picked_at: z.string().nullable(),
});
const toOrder = (r: z.infer<typeof RowSchema>): Order => ({
  id: r.code, name: r.name, phone: r.phone, service: r.service, qty: r.qty, note: r.note, status: r.status, due: r.due,
  total: r.total, ...(r.picked_at ? { pickedAt: r.picked_at } : {}),
});

const remote = (sb: SupabaseClient): OrdersApi => ({
  async list() {
    const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return z.array(RowSchema).parse(data).map(toOrder);
  },
  async add(order, total) {
    const { error } = await sb.from("orders").insert({ ...order, total });
    if (error) throw error;
  },
  async update(id, order, total) {
    const { error } = await sb.from("orders").update({ ...order, total }).eq("code", id);
    if (error) throw error;
  },
  async setStatus(id, status) {
    const picked = status === "picked" ? { picked_at: new Date().toISOString() } : {};
    const { error } = await sb.from("orders").update({ status, ...picked }).eq("code", id);
    if (error) throw error;
  },
});

export const ordersApi: OrdersApi = supabase ? remote(supabase) : local;
