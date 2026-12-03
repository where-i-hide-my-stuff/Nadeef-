import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type Status = "received" | "cleaning" | "ready" | "picked";
export type Service = "wash" | "iron" | "dry";
export type Order = { id: string; name: string; phone: string; service: Service; qty: number; note: string; status: Status; due: string; total: number };
export type NewOrder = Omit<Order, "id" | "status" | "total">;
export const FLOW: Status[] = ["received", "cleaning", "ready", "picked"];
export const PRICE: Record<Service, number> = { wash: 2, iron: 1, dry: 5 }; // per item, edit to match your price list

export type Api = {
  list(): Promise<Order[]>;
  add(o: NewOrder): Promise<void>;
  setStatus(id: string, s: Status): Promise<void>;
  track(code: string): Promise<Status | null>;
};

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
/** null when no Supabase keys are set: the app then runs in local-only mode. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

const KEY = "nadeef.orders.v1";
const read = (): Order[] => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r) as Order[]; } catch { /* unavailable */ } return []; };
const write = (o: Order[]) => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* unavailable */ } };
const newCode = () => "N-" + Math.random().toString(36).slice(2, 8).toUpperCase();

const local: Api = {
  async list() { return read(); },
  async add(o) { write([{ ...o, id: newCode(), status: "received", total: PRICE[o.service] * o.qty }, ...read()]); },
  async setStatus(id, s) { write(read().map(x => (x.id === id ? { ...x, status: s } : x))); },
  async track(c) { return read().find(x => x.id.toLowerCase() === c.trim().toLowerCase())?.status ?? null; },
};

type Row = { code: string; name: string; phone: string; service: Service; qty: number; note: string; status: Status; due: string; total: number | string };
const toOrder = (r: Row): Order => ({ id: r.code, name: r.name, phone: r.phone, service: r.service, qty: r.qty, note: r.note, status: r.status, due: r.due, total: Number(r.total) });

const remote = (sb: SupabaseClient): Api => ({
  async list() {
    const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return (data as Row[]).map(toOrder);
  },
  async add(o) {
    const { error } = await sb.from("orders").insert({ ...o, total: PRICE[o.service] * o.qty });
    if (error) throw error;
  },
  async setStatus(id, s) {
    const { error } = await sb.from("orders").update({ status: s }).eq("code", id);
    if (error) throw error;
  },
  async track(c) {
    const { data, error } = await sb.rpc("track_order", { p_code: c.trim() });
    if (error) throw error;
    return ((data as { status: Status }[] | null) ?? [])[0]?.status ?? null;
  },
});

export const api: Api = supabase ? remote(supabase) : local;
