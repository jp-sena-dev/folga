import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCurrentUser,
  isUnauthorizedDomainError,
  signInWithGoogle,
  signOut,
} from "@/services/authentication-service";
import type { User } from "@/types/user";
import { queryKeys } from "./query-keys";

export { isUnauthorizedDomainError };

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
        queryClient.removeQueries({ queryKey: queryKeys.finances });
      return user;
    },
  });
}

function useReloadCurrentUser() {
  const queryClient = useQueryClient();
  return () => {
    // Never show one person's cached finances to another.
    queryClient.removeQueries({ queryKey: queryKeys.finances });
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
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.currentUser, null);
      queryClient.removeQueries({ queryKey: queryKeys.finances });
    },
  });
}
