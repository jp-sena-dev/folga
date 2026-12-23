import { Meter } from "@/components/meter";
import type { Finances } from "@/types/finances";
import {
  formatCurrency,
  formatDecimal,
  formatPercentage,
} from "@/utils/formatting";
import { getOutgoingInCents } from "@/utils/month-forecast";
import type { MonthlyBudget } from "@/utils/monthly-budget";
import { EmptyCard } from "./empty-card";
import { PanelCard } from "@/components/panel-card";

function describeCoverage(reserveInCents: number, outgoingInCents: number) {
  const monthsCovered =
    Math.floor((reserveInCents / outgoingInCents) * 10) / 10;
  return `Cobre ${formatDecimal(monthsCovered)} ${monthsCovered < 2 ? "mês" : "meses"} do que sai hoje.`;
}

/** The savings for a bad month, and how long they would last. */
export function ReservePanel({
  finances: { reserveInCents, reserveGoalInCents },
  budget,
}: {
  finances: Finances;
  budget: MonthlyBudget;
}) {
  if (reserveInCents === 0 && reserveGoalInCents === 0)
    return (
      <EmptyCard
        title="Reserva"
        description="Informe quanto tem guardado para ver quantos meses de contas isso cobre."
        link={{ href: "/mais", label: "Informar reserva" }}
      />
    );
  const outgoingInCents = getOutgoingInCents(budget);
  const goalRatio = reserveInCents / reserveGoalInCents;
  return (
    <PanelCard title="Reserva">
      <p className="mt-2">
        <strong className="text-[1.625rem] leading-tight font-extrabold tracking-tight">
          {formatCurrency(reserveInCents)}
        </strong>
        {reserveGoalInCents > 0 && (
          <span className="text-sm text-muted">
            {" "}
            de {formatCurrency(reserveGoalInCents)} (
            {formatPercentage(goalRatio)})
          </span>
        )}
      </p>
      {reserveGoalInCents > 0 && (
        <Meter label="Reserva guardada" ratio={goalRatio} tone="blue" />
      )}
      {reserveInCents > 0 && outgoingInCents > 0 && (
        <p className="mt-2 text-sm text-muted">
          {describeCoverage(reserveInCents, outgoingInCents)}
        </p>
      )}
    </PanelCard>
  );
}
