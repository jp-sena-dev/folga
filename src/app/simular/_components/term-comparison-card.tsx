import { Card } from "@/components/card";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { formatCurrency } from "@/utils/formatting";
import type { BudgetStatus } from "@/utils/monthly-budget";
import type { PurchaseSimulation } from "@/utils/purchase-simulation";

const statusBadges: Record<
  BudgetStatus,
  { tone: StatusBadgeTone; label: string }
> = {
  comfortable: { tone: "positive", label: "Cabe" },
  tight: { tone: "warning", label: "Aperta" },
  short: { tone: "negative", label: "Não cabe" },
};

export function TermComparisonCard({
  simulations,
  chosenTerm,
  onChooseTerm,
}: {
  simulations: PurchaseSimulation[];
  chosenTerm: number;
  onChooseTerm: (term: number) => void;
}) {
  return (
    <Card>
      <h2 className="text-lg font-extrabold tracking-tight">
        Compare os prazos
      </h2>
      <p className="text-sm text-muted">
        Sem juros. Se a loja cobrar, digite o valor total com eles.
      </p>
      <ul className="mt-2 divide-y divide-line">
        {simulations.map(
          ({ installmentCount, installmentInCents, status, tightestMonth }) => {
            const { tone, label } = statusBadges[status];
            const { leftoverInCents } = tightestMonth;
            const isChosen = installmentCount === chosenTerm;
            return (
              <li key={installmentCount}>
                <button
                  type="button"
                  aria-pressed={isChosen}
                  onClick={() => onChooseTerm(installmentCount)}
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl py-2 text-left hover:opacity-75"
                >
                  <span className="min-w-0 flex-1 leading-snug">
                    <span
                      className={`block ${isChosen ? "font-extrabold" : "font-semibold"}`}
                    >
                      {installmentCount === 1
                        ? "À vista"
                        : `${installmentCount}x de ${formatCurrency(installmentInCents)}`}
                    </span>
                    <span className="block text-sm text-muted">
                      {leftoverInCents < 0 ? "Faltam" : "Sobram"}{" "}
                      {formatCurrency(Math.abs(leftoverInCents))} no pior mês
                    </span>
                  </span>
                  <StatusBadge tone={tone}>{label}</StatusBadge>
                </button>
              </li>
            );
          },
        )}
      </ul>
    </Card>
  );
}
