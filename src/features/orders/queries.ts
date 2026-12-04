import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Status } from "@/shared/domain";
import { ordersApi } from "./api";
import type { NewOrder } from "./schema";

export const orderKeys = {
  all: ["orders"] as const,
  list: () => [...orderKeys.all, "list"] as const,
};

export const ordersQuery = () => queryOptions({ queryKey: orderKeys.list(), queryFn: () => ordersApi.list() });
export const useOrders = () => useQuery(ordersQuery());

/** Create (no id) or update (with id) an order. */
export function useSaveOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, order, total }: { id?: string | undefined; order: NewOrder; total: number }) =>
      id ? ordersApi.update(id, order, total) : ordersApi.add(order, total),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  });
}

export function useSetOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Status }) => ordersApi.setStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: orderKeys.all }),
  });
}
