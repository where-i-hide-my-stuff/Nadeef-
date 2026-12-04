import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Role } from "@/shared/domain";
import { supabase } from "@/shared/lib/supabase";

export type StaffMember = { id: string; email: string; role: Role };
export type StaffApi = { list(): Promise<StaffMember[]>; setRole(id: string, role: Role): Promise<void> };

const local: StaffApi = { async list() { return []; }, async setRole() { /* no roles in local mode */ } };

const Rows = z.array(z.object({ user_id: z.string(), email: z.string(), role: z.enum(["owner", "staff"]) }));

const remote = (sb: SupabaseClient): StaffApi => ({
  async list() {
    const { data, error } = await sb.from("profiles").select("user_id,email,role").order("email");
    if (error) throw error;
    return Rows.parse(data).map(r => ({ id: r.user_id, email: r.email, role: r.role }));
  },
  async setRole(id, role) {
    const { error } = await sb.from("profiles").update({ role }).eq("user_id", id);
    if (error) throw error;
  },
});

export const staffApi: StaffApi = supabase ? remote(supabase) : local;
