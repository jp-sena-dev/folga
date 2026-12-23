import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getFinances } from "@/services/finances-service";
import type { Finances } from "@/types/finances";
import { queryKeys } from "./query-keys";

/**
 * Firestore charges for each read, so what is loaded stays in memory: neither
 * changing pages nor coming back to the browser tab reads it again. Changes
 * made on another device arrive when the page is reloaded.
 */
export function useFinances() {
  return useQuery({
    queryKey: queryKeys.finances,
    queryFn: getFinances,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}

/** Runs one of finances-service's changes and shows the result everywhere. */
export function useChangeFinances<Input>(
  change: (input: Input) => Promise<Finances>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: async (finances) => {
      // A read that began before the change could bring the old data back.
      await queryClient.cancelQueries({ queryKey: queryKeys.finances });
      queryClient.setQueryData(queryKeys.finances, finances);
    },
  });
}
