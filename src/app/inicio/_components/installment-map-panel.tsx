import type { InstallmentPlan } from "@/types/finances";
import {
  formatCurrency,
  formatMonthAndYear,
  formatMonthName,
  formatShortMonthAndYear,
  sumAmounts,
} from "@/utils/formatting";
import {
  getInstallmentAmountInCents,
  getLastMonth,
} from "@/utils/installments";
import { listInstallmentSpans } from "@/utils/month-forecast";
import { listInstallmentsOfMonth } from "@/utils/monthly-budget";
import { EmptyCard } from "./empty-card";
import { PanelCard } from "@/components/panel-card";

const MOST_MONTHS_WITH_EVERY_LABEL = 12;
const MONTHS_BETWEEN_LABELS = 3;

/** Until when each purchase goes, and how much they add up to each month. */
export function InstallmentMapPanel({
  plans,
  months,
  currentMonth,
}: {
  plans: InstallmentPlan[];
  months: string[];
  currentMonth: string;
}) {
  const spans = listInstallmentSpans(plans, months);
  if (spans.length === 0)
    return (
      <EmptyCard
        title="Mapa das parcelas"
        description="Nenhuma parcela em aberto neste período. Quando houver, aqui aparece até quando cada uma vai."
        link={{ href: "/parcelas", label: "Ver parcelas" }}
      />
    );
  const totals = months.map((month) => ({
    month,
    amountInCents: sumAmounts(
      listInstallmentsOfMonth(plans, month, currentMonth),
    ),
  }));
  const heaviest = totals.reduce((most, total) =>
    total.amountInCents > most.amountInCents ? total : most,
  );
  const monthColumns = {
    gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))`,
  };
  const labelStep =
    months.length > MOST_MONTHS_WITH_EVERY_LABEL ? MONTHS_BETWEEN_LABELS : 1;

  return (
    <PanelCard
      title="Mapa das parcelas"
      description="Até quando cada uma vai, e o total de cada mês."
    >
      <div
        aria-hidden
        className="mt-3 grid text-[0.6875rem] text-muted"
        style={monthColumns}
      >
        {months.map((month, index) => (
          <span key={month} className="text-center whitespace-nowrap">
            {index % labelStep === 0 && formatMonthName(month).slice(0, 3)}
          </span>
        ))}
      </div>
      <ul className="mt-2 space-y-3">
        {spans.map(({ plan, firstIndex, lastIndex, continuesAfter }) => (
          <li key={plan.id}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 font-semibold break-words">
                {plan.name}
              </span>
              <span className="shrink-0 text-muted">
                {formatCurrency(getInstallmentAmountInCents(plan, 0))} até{" "}
                {formatShortMonthAndYear(getLastMonth(plan))}
              </span>
            </div>
            <div
              aria-hidden
              className="mt-1 grid h-3 rounded-full bg-soft"
              style={monthColumns}
            >
              <span
                className={`bg-chart-installments ${continuesAfter ? "rounded-l-full" : "rounded-full"}`}
                style={{ gridColumn: `${firstIndex + 1} / ${lastIndex + 2}` }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm font-semibold">Total de cada mês</p>
      <ul
        className="mt-1 grid h-14 items-end border-b border-outline"
        style={monthColumns}
      >
        {totals.map(({ month, amountInCents }) => (
          <li key={month} className="flex h-full items-end justify-center">
            <span className="sr-only">
              {formatMonthAndYear(month)}: {formatCurrency(amountInCents)}
            </span>
            <span
              aria-hidden
              className="w-[70%] max-w-5 rounded-t bg-chart-installments"
              style={{
                height: `${(amountInCents / heaviest.amountInCents) * 100}%`,
              }}
            />
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-muted">
        Mês mais pesado: {formatMonthAndYear(heaviest.month)}, com{" "}
        <strong className="text-ink">
          {formatCurrency(heaviest.amountInCents)}
        </strong>
        .
      </p>
    </PanelCard>
  );
}
