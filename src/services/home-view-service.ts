// How the home page looks; a preference of this device.
import { readStoredValue, writeStoredValue } from "./browser-storage";

export type HomeView = "compact" | "detailed";

/** The panels of the detailed view, in the order they appear. */
export const HOME_PANELS = [
  { value: "future", label: "Prévia do futuro" },
  { value: "leftover", label: "Quanto sobra" },
  { value: "installment-map", label: "Mapa das parcelas" },
  { value: "categories", label: "Pra onde foi" },
  { value: "debt", label: "Termômetro das dívidas" },
  { value: "due-dates", label: "Quando cada conta vence" },
  { value: "money-back", label: "Quando o dinheiro volta" },
  { value: "reserve", label: "Reserva" },
] as const;

export type HomePanelId = (typeof HOME_PANELS)[number]["value"];

const HOME_VIEW_STORAGE_KEY = "folga:home-view";
const HIDDEN_PANELS_STORAGE_KEY = "folga:hidden-panels";

export async function getHomeView(): Promise<HomeView> {
  return readStoredValue<HomeView>(HOME_VIEW_STORAGE_KEY) === "detailed"
    ? "detailed"
    : "compact";
}

export async function saveHomeView(view: HomeView): Promise<void> {
  writeStoredValue(HOME_VIEW_STORAGE_KEY, view);
}

/** Keeps the hidden ones, so panels created later start visible. */
export async function getHiddenPanels(): Promise<HomePanelId[]> {
  return readStoredValue<HomePanelId[]>(HIDDEN_PANELS_STORAGE_KEY) ?? [];
}

export async function saveHiddenPanels(panels: HomePanelId[]): Promise<void> {
  writeStoredValue(HIDDEN_PANELS_STORAGE_KEY, panels);
}
