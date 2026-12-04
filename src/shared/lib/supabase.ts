import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** null when no Supabase keys are set: the app then runs in local-only mode. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

/** True when a Supabase project is configured (shared mode). */
export const hasBackend = supabase !== null;
