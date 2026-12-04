import type { SupabaseClient } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/react-query";
import type { Role } from "@/shared/domain";
import { supabase } from "@/shared/lib/supabase";

const local = async (): Promise<Role> => "owner"; // single-device mode: the person using it is the owner

const remote = (sb: SupabaseClient) => async (): Promise<Role> => {
  try {
    const { data: u } = await sb.auth.getUser();
    const { data } = await sb.from("profiles").select("role").eq("user_id", u.user?.id ?? "").maybeSingle();
    return (data as { role?: string } | null)?.role === "owner" ? "owner" : "staff";
  } catch { return "staff"; } // schema-admin.sql not run yet: everyone is staff
};

const getRole = supabase ? remote(supabase) : local;

/** The signed-in person's role. Keyed by user id so switching accounts never shows the old role. */
export const useRole = (userId?: string) =>
  useQuery({ queryKey: ["auth", "role", userId ?? "local"], queryFn: getRole, staleTime: 5 * 60_000 });
