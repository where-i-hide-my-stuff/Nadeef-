import type { Session } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import { supabase } from "@/shared/lib/supabase";

// Supabase's session is an external store: subscribe once per app load and let React read it.
// undefined = still loading, null = signed out. Local mode has no sessions (always null).
let current: Session | null | undefined = supabase ? undefined : null;
const listeners = new Set<() => void>();
let started = false;

const emit = () => listeners.forEach(l => l());

function start() {
  if (started || !supabase) return;
  started = true;
  void supabase.auth.getSession().then(({ data }) => { current = data.session; emit(); });
  supabase.auth.onAuthStateChange((_event, session) => { current = session; emit(); });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const useSession = () => useSyncExternalStore(subscribe, () => current, () => null);
export const signOut = () => supabase?.auth.signOut();
