import { Card } from "@/components/card";
import { Meter } from "@/components/meter";
import { StatusBadge } from "@/components/status-badge";
import type { Finances } from "@/types/finances";
import { formatCurrency, formatPercentage } from "@/utils/formatting";
import { HEALTHY_DEBT_RATIO, type MonthlyBudget } from "@/utils/monthly-budget";

/** Debts and savings: the two things that decide how a bad month goes. */
export function HealthCard({
  finances,
  budget,
}: {
  finances: Finances;
  budget: MonthlyBudget;
}) {
  const { reserveInCents, reserveGoalInCents } = finances;
  const isDebtHealthy = budget.debtRatio <= HEALTHY_DEBT_RATIO;
  const showsDebts = budget.incomeInCents > 0;
  const showsReserve = reserveInCents > 0 || reserveGoalInCents > 0;
  if (!showsDebts && !showsReserve) return null;
  return (
    <Card tone="soft" className="space-y-5">
      {showsDebts && (
        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-bold">Dívidas</h2>
            <StatusBadge tone={isDebtHealthy ? "positive" : "negative"}>
              {formatPercentage(budget.debtRatio)} da renda
            </StatusBadge>
          </div>
          <Meter
            label="Parte da renda em parcelas"
            ratio={budget.debtRatio}
            tone={isDebtHealthy ? "brand" : "danger"}
          />
          <p className="mt-1.5 text-sm text-muted">
            {isDebtHealthy
              ? "Até 30% está tranquilo."
              : "Passou dos 30%. Melhor segurar parcelas novas."}
          </p>
        </section>
      )}
      {showsReserve && (
        <section>
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <h2 className="font-bold">Reserva</h2>
            <p className="text-sm font-bold">
              {formatCurrency(reserveInCents)}
              {reserveGoalInCents > 0 &&
                ` de ${formatCurrency(reserveGoalInCents)}`}
            </p>
          </div>
          {reserveGoalInCents > 0 && (
            <Meter
              label="Reserva guardada"
              ratio={reserveInCents / reserveGoalInCents}
              tone="blue"
            />
          )}
        </section>
      )}
    </Card>
  );
}
