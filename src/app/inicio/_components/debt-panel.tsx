import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import type { Finances } from "@/types/finances";
import {
  formatMonthAndYear,
  formatPercentage,
  formatCurrency,
} from "@/utils/formatting";
import {
  findHealthyDebtMonth,
  getDebtRoomInCents,
} from "@/utils/month-forecast";
import {
  EXCESSIVE_DEBT_RATIO,
  HEALTHY_DEBT_RATIO,
  type MonthlyBudget,
} from "@/utils/monthly-budget";
import { EmptyCard } from "./empty-card";
import { PanelCard } from "@/components/panel-card";

/** Where the scale ends, unless the debts go further. */
const SCALE_END_RATIO = 0.6;

function judgeDebt(debtRatio: number): {
  tone: StatusBadgeTone;
  label: string;
} {
  if (debtRatio > EXCESSIVE_DEBT_RATIO)
    return { tone: "negative", label: "Pesado" };
  if (debtRatio > HEALTHY_DEBT_RATIO)
    return { tone: "warning", label: "Atenção" };
  return { tone: "positive", label: "Tranquilo" };
}

/** How much of the income the installments of this month take. */
export function DebtPanel({
  finances,
  budget,
}: {
  finances: Finances;
  budget: MonthlyBudget;
}) {
  const { debtRatio, incomeInCents, installmentsInCents, month } = budget;
  if (incomeInCents === 0)
    return (
      <EmptyCard
        title="Termômetro das dívidas"
        description="Cadastre sua renda para ver quanto dela vai para as parcelas."
        link={{ href: "/mais", label: "Cadastrar renda" }}
      />
    );
  const { tone, label } = judgeDebt(debtRatio);
  const scaleEnd = Math.max(SCALE_END_RATIO, debtRatio);
  const toPosition = (ratio: number) => `${(ratio / scaleEnd) * 100}%`;
  const zones = [
    { from: 0, to: HEALTHY_DEBT_RATIO, className: "bg-brand" },
    {
      from: HEALTHY_DEBT_RATIO,
      to: EXCESSIVE_DEBT_RATIO,
      className: "bg-amber",
    },
    { from: EXCESSIVE_DEBT_RATIO, to: scaleEnd, className: "bg-danger-fill" },
  ];
  const healthyMonth =
    debtRatio > HEALTHY_DEBT_RATIO
      ? findHealthyDebtMonth(finances, month)
      : null;

  return (
    <PanelCard title="Termômetro das dívidas">
      <div className="mt-2 flex items-center justify-between gap-3">
        <p>
          <strong className="text-[1.625rem] leading-tight font-extrabold tracking-tight">
            {formatPercentage(debtRatio)}
          </strong>{" "}
          <span className="text-sm text-muted">da renda em parcelas</span>
        </p>
        <StatusBadge tone={tone}>{label}</StatusBadge>
      </div>
      <div aria-hidden className="relative mt-4 h-4">
        <div className="flex h-full gap-[2px] overflow-hidden rounded-full">
          {zones.map((zone) => (
            <span
              key={zone.from}
              className={zone.className}
              style={{ width: toPosition(zone.to - zone.from) }}
            />
          ))}
        </div>
        <span
          className="absolute -inset-y-1.5 w-1.5 -translate-x-1/2 rounded-full bg-ink ring-2 ring-surface"
          style={{ left: toPosition(debtRatio) }}
        />
      </div>
      <div aria-hidden className="relative mt-2.5 h-4 text-xs text-muted">
        <span className="absolute left-0">0%</span>
        {[HEALTHY_DEBT_RATIO, EXCESSIVE_DEBT_RATIO].map((ratio) => (
          <span
            key={ratio}
            className="absolute -translate-x-1/2"
            style={{ left: toPosition(ratio) }}
          >
            {formatPercentage(ratio)}
          </span>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">
        São {formatCurrency(installmentsInCents)} de{" "}
        {formatCurrency(incomeInCents)}.{" "}
        {healthyMonth
          ? `Volta a ficar dentro dos ${formatPercentage(HEALTHY_DEBT_RATIO)} em ${formatMonthAndYear(healthyMonth)}, se não entrar parcela nova.`
          : `Ainda cabem ${formatCurrency(getDebtRoomInCents(budget))} por mês em parcelas sem passar de ${formatPercentage(HEALTHY_DEBT_RATIO)}.`}
      </p>
    </PanelCard>
  );
}
