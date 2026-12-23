import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import {
  getThemePreference,
  saveThemePreference,
} from "@/services/theme-service";
import type { ThemePreference } from "@/types/theme";
import { queryKeys } from "./query-keys";

function applyTheme(theme: ThemePreference) {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
  // Colors the phone's status bar like the page.
  const canvasColor = getComputedStyle(document.body).backgroundColor;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", canvasColor));
}

export function useThemePreference() {
  return useQuery({ queryKey: queryKeys.theme, queryFn: getThemePreference });
}

export function useSaveThemePreference() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveThemePreference,
    onMutate: (theme) => {
      queryClient.setQueryData(queryKeys.theme, theme);
    },
  });
}

/** Keeps the document in the chosen theme; used once, around the whole app. */
export function useApplyTheme() {
  const { data: theme } = useThemePreference();
  useEffect(() => {
    if (!theme) return;
    applyTheme(theme);
    if (theme !== "system") return;
    const deviceTheme = matchMedia("(prefers-color-scheme: dark)");
    const reapplyTheme = () => applyTheme("system");
    deviceTheme.addEventListener("change", reapplyTheme);
    return () => deviceTheme.removeEventListener("change", reapplyTheme);
  }, [theme]);
}
