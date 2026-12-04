import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { StatusSchema, type Status } from "@/shared/domain";
import { ORDERS_KEY } from "@/shared/lib/storage-keys";
import { readJson } from "@/shared/lib/storage";
import { supabase } from "@/shared/lib/supabase";

export type TrackApi = { lookup(code: string): Promise<Status | null> };

const StoredStatuses = z.array(z.object({ id: z.string(), status: StatusSchema }));

const local: TrackApi = {
  async lookup(code) {
    const wanted = code.trim().toLowerCase();
    return readJson(ORDERS_KEY, StoredStatuses, []).find(o => o.id.toLowerCase() === wanted)?.status ?? null;
  },
};

// The database function returns the status only: no name, phone or notes.
const remote = (sb: SupabaseClient): TrackApi => ({
  async lookup(code) {
    const { data, error } = await sb.rpc("track_order", { p_code: code.trim() });
    if (error) throw error;
    return z.array(z.object({ status: StatusSchema })).parse(data ?? [])[0]?.status ?? null;
  },
});

export const trackApi: TrackApi = supabase ? remote(supabase) : local;
