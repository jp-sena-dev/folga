import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getHiddenPanels,
  getHomeView,
  saveHiddenPanels,
  saveHomeView,
} from "@/services/home-view-service";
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

export function useHiddenPanels() {
  return useQuery({
    queryKey: queryKeys.hiddenPanels,
    queryFn: getHiddenPanels,
  });
}

export function useSaveHiddenPanels() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveHiddenPanels,
    onMutate: (panels) => {
      queryClient.setQueryData(queryKeys.hiddenPanels, panels);
    },
  });
}
