"use client";

import { useState } from "react";
import { FuturePreview } from "@/components/future-preview";
import { useHiddenPanels } from "@/hooks/use-home-view";
import { HOME_PANELS, type HomePanelId } from "@/services/home-view-service";
import type { Finances } from "@/types/finances";
import { getMonthOfDate, getYearOfMonth } from "@/utils/dates";
import { formatCurrency, formatMonthName } from "@/utils/formatting";
import {
  getYearRange,
  listBudgets,
  listPeriodMonths,
  type ForecastPeriod,
} from "@/utils/month-forecast";
import type { MonthlyBudget } from "@/utils/monthly-budget";
import { DebtPanel } from "./debt-panel";
import { DueDatesPanel } from "./due-dates-panel";
import { EmptyCard } from "./empty-card";
import { InstallmentMapPanel } from "./installment-map-panel";
import { LeftoverPanel } from "./leftover-panel";
import { MoneyBackPanel } from "./money-back-panel";
import { PanelChooser } from "./panel-chooser";
import { PeriodControl } from "./period-control";
import { ReservePanel } from "./reserve-panel";
import { SpendingByCategoryCard } from "./spending-by-category-card";

/** The panels that follow the chosen months; the others are about today. */
const PERIOD_PANELS: HomePanelId[] = [
  "future",
  "leftover",
  "installment-map",
  "categories",
];

/** Deleting an old record can leave the chosen year out of the range. */
const keepInRange = (
  period: ForecastPeriod,
  { firstYear, lastYear }: { firstYear: number; lastYear: number },
): ForecastPeriod =>
  period.kind === "year"
    ? {
        kind: "year",
        year: Math.min(lastYear, Math.max(firstYear, period.year)),
      }
    : period;

export function DetailedPanels({
  finances,
  budget,
  todayDate,
}: {
  finances: Finances;
  /** Of the current month. */
  budget: MonthlyBudget;
  todayDate: string;
}) {
  const { data: hiddenPanels = [] } = useHiddenPanels();
  const [chosenPeriod, setChosenPeriod] = useState<ForecastPeriod>({
    kind: "next",
    monthCount: 12,
  });
  const currentMonth = getMonthOfDate(todayDate);
  const yearRange = getYearRange(finances, currentMonth);
  const period = keepInRange(chosenPeriod, yearRange);
  const months = listPeriodMonths(period, currentMonth);
  const budgets = listBudgets(finances, months, currentMonth);
  const visiblePanels = HOME_PANELS.map(({ value }) => value).filter(
    (panel) => !hiddenPanels.includes(panel),
  );
  const shows = (panel: HomePanelId) => visiblePanels.includes(panel);
  const hasIncome = finances.incomes.length > 0;
  const plans = finances.installmentPlans;

  return (
    <>
      <PanelChooser visiblePanels={visiblePanels} />
      {PERIOD_PANELS.some(shows) && (
        <PeriodControl
          period={period}
          currentMonth={currentMonth}
          {...yearRange}
          onChange={setChosenPeriod}
        />
      )}
      {!hasIncome && (shows("future") || shows("leftover")) && (
        <EmptyCard
          title="Quanto sobra, mês a mês"
          description="Cadastre sua renda para ver quanto sobra e pra onde ela vai em cada mês."
          link={{ href: "/mais", label: "Cadastrar renda" }}
        />
      )}
      {hasIncome && shows("future") && (
        <FuturePreview
          title={
            budgets[0].month < currentMonth ? "Mês a mês" : "Prévia do futuro"
          }
          description={`Sua renda de ${formatCurrency(budget.incomeInCents)} por mês, já com as contas e parcelas que você tem.`}
          budgets={budgets}
          plans={plans}
          currentMonth={currentMonth}
        />
      )}
      {hasIncome && shows("leftover") && (
        <LeftoverPanel months={months} budgets={budgets} />
      )}
      {shows("installment-map") && (
        <InstallmentMapPanel
          plans={plans}
          months={months}
          currentMonth={currentMonth}
        />
      )}
      {shows("categories") && (
        <SpendingByCategoryCard
          // Only what was recorded: the months ahead have no expenses yet.
          expenses={finances.expenses.filter(({ date }) =>
            period.kind === "year"
              ? getYearOfMonth(date) === period.year
              : getMonthOfDate(date) === currentMonth,
          )}
          periodName={
            period.kind === "year"
              ? String(period.year)
              : formatMonthName(currentMonth)
          }
        />
      )}
      {shows("debt") && <DebtPanel finances={finances} budget={budget} />}
      {shows("due-dates") && (
        <DueDatesPanel finances={finances} todayDate={todayDate} />
      )}
      {shows("money-back") && (
        <MoneyBackPanel plans={plans} currentMonth={currentMonth} />
      )}
      {shows("reserve") && <ReservePanel finances={finances} budget={budget} />}
    </>
  );
}
