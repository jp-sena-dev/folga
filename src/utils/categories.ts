export const CATEGORIES = [
  { id: "groceries", label: "Mercado" },
  { id: "eating-out", label: "Comida fora" },
  { id: "transport", label: "Transporte" },
  { id: "home", label: "Casa" },
  { id: "health", label: "Saúde" },
  { id: "leisure", label: "Lazer" },
  { id: "streaming", label: "Streaming" },
  { id: "shopping", label: "Compras" },
  { id: "education", label: "Educação" },
  { id: "investments", label: "Investimentos" },
  { id: "other", label: "Outros" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const CATEGORY_OPTIONS = CATEGORIES.map(({ id, label }) => ({
  value: id,
  label,
}));

export const getCategoryLabel = (categoryId: CategoryId) =>
  CATEGORIES.find(({ id }) => id === categoryId)?.label ?? "Outros";
