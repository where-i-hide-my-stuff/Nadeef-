import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Status = "received" | "cleaning" | "ready" | "picked" | "cancelled";
export type Service = "wash" | "iron" | "dry";
export type Role = "owner" | "staff";
export type Order = { id: string; name: string; phone: string; service: Service; qty: number; note: string; status: Status; due: string; total: number; pickedAt?: string };
export type NewOrder = Omit<Order, "id" | "status" | "total" | "pickedAt">;
export type Prices = Record<Service, number>;
export type StaffMember = { id: string; email: string; role: Role };
export const FLOW: Status[] = ["received", "cleaning", "ready", "picked"];
export const OPEN: Status[] = ["received", "cleaning", "ready"];
export const SERVICES: Service[] = ["wash", "iron", "dry"];
export const DEFAULT_PRICES: Prices = { wash: 2, iron: 1, dry: 5 };

export type Api = {
  list(): Promise<Order[]>;
  add(o: NewOrder, total: number): Promise<void>;
  update(id: string, o: NewOrder, total: number): Promise<void>;
  setStatus(id: string, s: Status): Promise<void>;
  track(code: string): Promise<Status | null>;
  prices(): Promise<Prices>;
  setPrice(s: Service, price: number): Promise<void>;
  role(): Promise<Role>;
  staff(): Promise<StaffMember[]>;
  setRole(id: string, r: Role): Promise<void>;
};

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
/** null when no Supabase keys are set: the app then runs in local-only mode. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

const KEY = "nadeef.orders.v1";
const PKEY = "nadeef.prices.v1";
const read = (): Order[] => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r) as Order[]; } catch { /* unavailable */ } return []; };
const write = (o: Order[]) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* unavailable */ } };
const readPrices = (): Prices => {
  try { const r = localStorage.getItem(PKEY); if (r) return { ...DEFAULT_PRICES, ...(JSON.parse(r) as Partial<Prices>) }; } catch { /* unavailable */ }
  return DEFAULT_PRICES;
};
const newCode = () => "N-" + Math.random().toString(36).slice(2, 8).toUpperCase();
const stamp = (s: Status) => (s === "picked" ? { pickedAt: new Date().toISOString() } : {});

const local: Api = {
  async list() { return read(); },
  async add(o, total) { write([{ ...o, id: newCode(), status: "received", total }, ...read()]); },
  async update(id, o, total) { write(read().map(x => (x.id === id ? { ...x, ...o, total } : x))); },
  async setStatus(id, s) { write(read().map(x => (x.id === id ? { ...x, status: s, ...stamp(s) } : x))); },
  async track(c) { return read().find(x => x.id.toLowerCase() === c.trim().toLowerCase())?.status ?? null; },
  async prices() { return readPrices(); },
  async setPrice(s, price) { try { localStorage.setItem(PKEY, JSON.stringify({ ...readPrices(), [s]: price })); } catch { /* unavailable */ } },
  async role() { return "owner"; }, // single-device mode: the person using it is the owner
  async staff() { return []; },
  async setRole() { /* no roles in local mode */ },
};

type Row = { code: string; name: string; phone: string; service: Service; qty: number; note: string; status: Status; due: string; total: number | string; picked_at: string | null };
const toOrder = (r: Row): Order => ({
  id: r.code, name: r.name, phone: r.phone, service: r.service, qty: r.qty, note: r.note, status: r.status, due: r.due,
  total: Number(r.total), ...(r.picked_at ? { pickedAt: r.picked_at } : {}),
});

const remote = (sb: SupabaseClient): Api => ({
  async list() {
    const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data as Row[]).map(toOrder);
  },
  async add(o, total) {
    const { error } = await sb.from("orders").insert({ ...o, total });
    if (error) throw error;
  },
  async update(id, o, total) {
    const { error } = await sb.from("orders").update({ ...o, total }).eq("code", id);
    if (error) throw error;
  },
  async setStatus(id, s) {
    const { error } = await sb.from("orders").update({ status: s, ...(s === "picked" ? { picked_at: new Date().toISOString() } : {}) }).eq("code", id);
    if (error) throw error;
  },
  async track(c) {
    const { data, error } = await sb.rpc("track_order", { p_code: c.trim() });
    if (error) throw error;
    return ((data as { status: Status }[] | null) ?? [])[0]?.status ?? null;
  },
  async prices() {
    const { data, error } = await sb.from("prices").select("service,price");
    if (error || !data) return DEFAULT_PRICES; // schema-admin.sql not run yet
    const p = { ...DEFAULT_PRICES };
    for (const r of data as { service: Service; price: number | string }[]) p[r.service] = Number(r.price);
    return p;
  },
  async setPrice(s, price) {
    const { error } = await sb.from("prices").upsert({ service: s, price });
    if (error) throw error;
  },
  async role() {
    try {
      const { data: u } = await sb.auth.getUser();
      const { data } = await sb.from("profiles").select("role").eq("user_id", u.user?.id ?? "").maybeSingle();
      return (data as { role: Role } | null)?.role === "owner" ? "owner" : "staff";
    } catch { return "staff"; }
  },
  async staff() {
    const { data, error } = await sb.from("profiles").select("user_id,email,role").order("email");
    if (error) throw error;
    return (data as { user_id: string; email: string; role: Role }[]).map(r => ({ id: r.user_id, email: r.email, role: r.role }));
  },
  async setRole(id, r) {
    const { error } = await sb.from("profiles").update({ role: r }).eq("user_id", id);
    if (error) throw error;
  },
});

export const api: Api = supabase ? remote(supabase) : local;
