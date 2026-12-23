// How much the home page shows; a preference of this device.
import { readStoredValue, writeStoredValue } from "./browser-storage";

export type HomeView = "compact" | "detailed";

const HOME_VIEW_STORAGE_KEY = "folga:home-view";

export async function getHomeView(): Promise<HomeView> {
  return readStoredValue<HomeView>(HOME_VIEW_STORAGE_KEY) === "detailed"
    ? "detailed"
    : "compact";
}

export async function saveHomeView(view: HomeView): Promise<void> {
  writeStoredValue(HOME_VIEW_STORAGE_KEY, view);
}
