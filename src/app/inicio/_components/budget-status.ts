import type { StatusBadgeTone } from "@/components/status-badge";
import type { BudgetStatus, MonthlyBudget } from "@/utils/monthly-budget";

/** The same colors wherever a month is judged. */
export const statusFillClassNames: Record<BudgetStatus, string> = {
  comfortable: "bg-brand",
  tight: "bg-amber",
  short: "bg-danger-fill",
};

/** In words, because color alone does not reach everyone. */
export function describeStatus({ status, leftoverInCents }: MonthlyBudget): {
  tone: StatusBadgeTone;
  label: string;
} {
  if (leftoverInCents < 0) return { tone: "negative", label: "Vai faltar" };
  if (status === "short") return { tone: "negative", label: "Muita parcela" };
  if (status === "tight") return { tone: "warning", label: "Apertado" };
  return { tone: "positive", label: "Tranquilo" };
}
