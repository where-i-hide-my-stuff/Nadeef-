import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { DEFAULT_PRICES, ServiceSchema, type Prices, type Service } from "@/shared/domain";
import { PRICES_KEY } from "@/shared/lib/storage-keys";
import { readJson, writeJson } from "@/shared/lib/storage";
import { supabase } from "@/shared/lib/supabase";

export type PricesApi = { get(): Promise<Prices>; set(prices: Prices): Promise<void> };

const Stored = z.object({ wash: z.number().nonnegative(), iron: z.number().nonnegative(), dry: z.number().nonnegative() }).partial();

const local: PricesApi = {
  async get() { return { ...DEFAULT_PRICES, ...readJson(PRICES_KEY, Stored, {}) }; },
  async set(prices) { writeJson(PRICES_KEY, prices); },
};

const Rows = z.array(z.object({ service: ServiceSchema, price: z.coerce.number() }));

const remote = (sb: SupabaseClient): PricesApi => ({
  async get() {
    const { data, error } = await sb.from("prices").select("service,price");
    if (error || !data) return DEFAULT_PRICES; // schema-admin.sql not run yet
    const prices = { ...DEFAULT_PRICES };
    for (const r of Rows.parse(data)) prices[r.service] = r.price;
    return prices;
  },
  async set(prices) {
    const rows = (Object.keys(prices) as Service[]).map(service => ({ service, price: prices[service] }));
    const { error } = await sb.from("prices").upsert(rows);
    if (error) throw error;
  },
});

export const pricesApi: PricesApi = supabase ? remote(supabase) : local;
