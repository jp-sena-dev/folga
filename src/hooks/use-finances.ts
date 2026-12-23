import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getFinances,
  isMissingPermissionError,
} from "@/services/finances-service";
import { queueChange } from "@/services/pending-changes";
import type { Finances } from "@/types/finances";
import type { User } from "@/types/user";
import { applyChanges, type FinancesChange } from "@/utils/finances-changes";
import { queryKeys } from "./query-keys";

export { isMissingPermissionError };

const FAILED_READ_RETRIES = 2;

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
    // Trying again only helps when the connection failed, and a page that
    // opens after a failure shows it instead of starting over.
    retry: (failureCount, error) =>
      failureCount < FAILED_READ_RETRIES && !isMissingPermissionError(error),
    retryOnMount: false,
    refetchOnWindowFocus: ({ state }) => !isMissingPermissionError(state.error),
  });
}

/**
 * Changes what is on the screen at once; Firestore gets it a moment later,
 * together with the next ones. useSaveStatus tells how that went.
 */
export function useChangeFinances() {
  const queryClient = useQueryClient();
  return (change: FinancesChange) => {
    const user = queryClient.getQueryData<User | null>(queryKeys.currentUser);
    const finances = queryClient.getQueryData<Finances>(queryKeys.finances);
    if (!user || !finances) return;
    const showFinances = (newFinances: Finances) => {
      queryClient.setQueryData(queryKeys.finances, newFinances);
    };
    showFinances(applyChanges(finances, [change]));
    queueChange(user.id, change, showFinances);
  };
}
