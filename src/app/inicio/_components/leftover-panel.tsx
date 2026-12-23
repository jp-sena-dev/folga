"use client";

import { ToggleGroup } from "radix-ui";
import { useState } from "react";
import { StatusBadge } from "@/components/status-badge";
import {
  capitalize,
  formatCurrency,
  formatMonthAndYear,
  formatMonthName,
  formatShortMonthAndYear,
} from "@/utils/formatting";
import { findTightestMonth, sumBudgets } from "@/utils/month-forecast";
import type { MonthlyBudget } from "@/utils/monthly-budget";
import { describeStatus, statusFillClassNames } from "./budget-status";
import { PanelCard } from "@/components/panel-card";

const MONTHS_PER_ROW = 12;
const CHART_HEIGHT_IN_REM = 7.5;

const describeLeftover = (leftoverInCents: number) =>
  `${leftoverInCents < 0 ? "faltam" : "sobram"} ${formatCurrency(Math.abs(leftoverInCents))}`;

/** One column per month; tapping one tells its amount. */
export function LeftoverPanel({
  months,
  budgets,
}: {
  /** Every month of the period, for the columns to line up. */
  months: string[];
  /** Only the months the app knows about. */
  budgets: MonthlyBudget[];
}) {
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const tightest = findTightestMonth(budgets);
  const loosest = budgets.reduce((best, budget) =>
    budget.leftoverInCents > best.leftoverInCents ? budget : best,
  );
  const selected =
    budgets.find(({ month }) => month === selectedMonth) ?? tightest;
  const totals = sumBudgets(budgets);
  const status = describeStatus(selected);
  const highestInCents = Math.max(0, loosest.leftoverInCents);
  const lowestInCents = Math.min(0, tightest.leftoverInCents);
  const rows = Array.from(
    { length: Math.ceil(months.length / MONTHS_PER_ROW) },
    (_, index) =>
      months.slice(index * MONTHS_PER_ROW, (index + 1) * MONTHS_PER_ROW),
  );

  return (
    <PanelCard
      title="Quanto sobra, mês a mês"
      description={`De ${formatMonthAndYear(budgets[0].month)} a ${formatMonthAndYear(budgets[budgets.length - 1].month)}, com a renda e as contas de hoje.`}
    >
      <p className="mt-3 text-[1.625rem] leading-tight font-extrabold tracking-tight">
        {totals.leftoverInCents < 0 ? "Faltam" : "Sobram"}{" "}
        {formatCurrency(Math.abs(totals.leftoverInCents))}
      </p>
      <p className="text-sm text-muted">
        no total: entram {formatCurrency(totals.incomeInCents)} e saem{" "}
        {formatCurrency(totals.outgoingInCents)}.
      </p>
      <div
        aria-live="polite"
        className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-soft px-3.5 py-2.5"
      >
        <p className="leading-snug">
          <span className="block text-sm text-muted">
            {capitalize(formatMonthAndYear(selected.month))}
          </span>
          <strong>
            {capitalize(describeLeftover(selected.leftoverInCents))}
          </strong>
        </p>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>
      <ToggleGroup.Root
        type="single"
        aria-label="Escolher o mês"
        value={selected.month}
        onValueChange={(month) => month && setSelectedMonth(month)}
        className="mt-4 space-y-4"
      >
        {rows.map((rowMonths) => (
          <div key={rowMonths[0]}>
            {rows.length > 1 && (
              <p className="mb-1 text-xs text-muted">
                {formatShortMonthAndYear(rowMonths[0])} a{" "}
                {formatShortMonthAndYear(rowMonths[rowMonths.length - 1])}
              </p>
            )}
            <div className="-mx-1 flex">
              {rowMonths.map((month) => (
                <MonthColumn
                  key={month}
                  month={month}
                  budget={budgets.find((budget) => budget.month === month)}
                  highestInCents={highestInCents}
                  lowestInCents={lowestInCents}
                />
              ))}
            </div>
          </div>
        ))}
      </ToggleGroup.Root>
      {tightest.month !== loosest.month && (
        <p className="mt-3 text-sm text-muted">
          Mais apertado: {formatMonthAndYear(tightest.month)}. Mais folgado:{" "}
          {formatMonthAndYear(loosest.month)}.
        </p>
      )}
    </PanelCard>
  );
}

/** Grows up from the zero line, or down from it when money is missing. */
function MonthColumn({
  month,
  budget,
  highestInCents,
  lowestInCents,
}: {
  month: string;
  budget?: MonthlyBudget;
  highestInCents: number;
  lowestInCents: number;
}) {
  const rangeInCents = highestInCents - lowestInCents || 1;
  const leftoverInCents = budget?.leftoverInCents ?? 0;
  const barHeight = `max(2px, ${(Math.abs(leftoverInCents) / rangeInCents) * CHART_HEIGHT_IN_REM}rem)`;
  const bar = budget && (
    <span
      className={`w-[70%] max-w-5 ${leftoverInCents < 0 ? "rounded-b" : "rounded-t"} ${statusFillClassNames[budget.status]}`}
      style={{ height: barHeight }}
    />
  );
  return (
    <ToggleGroup.Item
      value={month}
      disabled={!budget}
      aria-label={
        budget
          ? `${formatMonthAndYear(month)}: ${describeLeftover(leftoverInCents)}`
          : `${formatMonthAndYear(month)}: sem registro`
      }
      className="group min-w-0 flex-1 cursor-pointer rounded-lg py-1 text-muted data-[state=on]:bg-soft data-[state=on]:text-ink disabled:cursor-default disabled:opacity-50"
    >
      <span
        className="flex items-end justify-center border-b border-outline"
        style={{
          height: `${(highestInCents / rangeInCents) * CHART_HEIGHT_IN_REM}rem`,
        }}
      >
        {leftoverInCents >= 0 && bar}
      </span>
      <span
        className="flex items-start justify-center"
        style={{
          height: `${(-lowestInCents / rangeInCents) * CHART_HEIGHT_IN_REM}rem`,
        }}
      >
        {leftoverInCents < 0 && bar}
      </span>
      <span className="mt-1 block text-center text-[0.6875rem] leading-4">
        {formatMonthName(month).slice(0, 3)}
      </span>
    </ToggleGroup.Item>
  );
}
