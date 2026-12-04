import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pricesApi } from "./api";

export const priceKeys = { all: ["prices"] as const };

export const usePrices = () => useQuery({ queryKey: priceKeys.all, queryFn: () => pricesApi.get(), staleTime: 60_000 });

export function useSavePrices() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: pricesApi.set,
    onSuccess: () => qc.invalidateQueries({ queryKey: priceKeys.all }),
  });
}
