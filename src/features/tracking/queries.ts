import { useQuery } from "@tanstack/react-query";
import { trackApi } from "./api";

export const trackKeys = { code: (code: string) => ["tracking", code] as const };

/** Looks up one order's status. Only runs once a code has been submitted. */
export const useTrackedStatus = (code: string) =>
  useQuery({ queryKey: trackKeys.code(code.toUpperCase()), queryFn: () => trackApi.lookup(code), enabled: code !== "", retry: false, staleTime: 0 });
