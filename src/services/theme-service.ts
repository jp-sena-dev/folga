// The theme is a preference of this device, so it stays in the browser.
import type { ThemePreference } from "@/types/theme";
import { readStoredValue, writeStoredValue } from "./browser-storage";

const THEME_STORAGE_KEY = "folga:theme";

export async function getThemePreference(): Promise<ThemePreference> {
  const savedTheme = readStoredValue<ThemePreference>(THEME_STORAGE_KEY);
  return savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : "system";
}

export async function saveThemePreference(
  theme: ThemePreference,
): Promise<void> {
  writeStoredValue(THEME_STORAGE_KEY, theme);
}

/** Runs before the first paint, so the page never flashes the other theme. */
export const APPLY_SAVED_THEME_SCRIPT = `try{var t=JSON.parse(localStorage.getItem("${THEME_STORAGE_KEY}"));if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
