import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Role } from "@/shared/domain";
import { staffApi } from "./staff-api";

export const staffKeys = { all: ["staff"] as const };

export const useStaff = () => useQuery({ queryKey: staffKeys.all, queryFn: () => staffApi.list() });

export function useSetRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => staffApi.setRole(id, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: staffKeys.all }),
  });
}
