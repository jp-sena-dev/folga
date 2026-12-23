import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getHomeView, saveHomeView } from "@/services/home-view-service";
import { queryKeys } from "./query-keys";

export function useHomeView() {
  return useQuery({ queryKey: queryKeys.homeView, queryFn: getHomeView });
}

export function useSaveHomeView() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveHomeView,
    onMutate: (view) => {
      queryClient.setQueryData(queryKeys.homeView, view);
    },
  });
}
