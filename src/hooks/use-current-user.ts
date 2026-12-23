import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import {
  getCurrentUser,
  isUnauthorizedDomainError,
  signInWithGoogle,
  signOut,
} from "@/services/authentication-service";
import {
  discardPendingChanges,
  hasPendingChanges,
  sendPendingChanges,
} from "@/services/pending-changes";
import type { User } from "@/types/user";
import { queryKeys } from "./query-keys";

export { isUnauthorizedDomainError };

/** Never show or save one person's finances as another's. */
function forgetFinances(queryClient: QueryClient) {
  discardPendingChanges();
  queryClient.removeQueries({ queryKey: queryKeys.finances });
}

/** Signing out with changes still waiting would lose them. */
async function saveAndSignOut() {
  await sendPendingChanges();
  if (hasPendingChanges()) throw new Error("There are unsaved changes.");
  await signOut();
}

export function useCurrentUser() {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: async () => {
      const previousUser = queryClient.getQueryData<User | null>(
        queryKeys.currentUser,
      );
      const user = await getCurrentUser();
      // Another browser tab may have changed accounts: drop what is loaded.
      if (previousUser && previousUser.email !== user?.email)
        forgetFinances(queryClient);
      return user;
    },
  });
}

function useReloadCurrentUser() {
  const queryClient = useQueryClient();
  return () => {
    forgetFinances(queryClient);
    return queryClient.invalidateQueries({ queryKey: queryKeys.currentUser });
  };
}

export function useSignInWithGoogle() {
  const reloadCurrentUser = useReloadCurrentUser();
  return useMutation({
    mutationFn: signInWithGoogle,
    onSuccess: reloadCurrentUser,
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveAndSignOut,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.currentUser, null);
      forgetFinances(queryClient);
    },
  });
}
