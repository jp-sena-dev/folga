"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { FinancesPage } from "@/components/finances-page";
import { BackIcon, FileIcon, ForwardIcon } from "@/components/icons";
import { StatusBadge } from "@/components/status-badge";
import type { Finances } from "@/types/finances";
import {
  addMonths,
  countMonthsBetween,
  getMonthOfDate,
  getTodayDate,
} from "@/utils/dates";
import {
  capitalize,
  formatCurrency,
  formatMonthAndYear,
} from "@/utils/formatting";
import { getMonthlyBudget } from "@/utils/monthly-budget";
import { EverydayExpensesCard } from "./everyday-expenses-card";
import { FixedBillsCard } from "./fixed-bills-card";

const MONTHS_AHEAD = 12;

export function ExpensesScreen() {
  return (
    <FinancesPage activeTab="expenses">
      {(finances) => <MonthlyExpenses finances={finances} />}
    </FinancesPage>
  );
}

function MonthlyExpenses({ finances }: { finances: Finances }) {
  const todayDate = getTodayDate();
  const currentMonth = getMonthOfDate(todayDate);
  const [month, setMonth] = useState(currentMonth);
  const budget = getMonthlyBudget(finances, month, currentMonth);
  const committedInCents =
    budget.fixedBillsInCents + budget.installmentsInCents;

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Gastos</h1>
      <div className="flex items-center gap-1">
        <MonthButton
          label="Mês anterior"
          onClick={() => setMonth(addMonths(month, -1))}
        >
          <BackIcon />
        </MonthButton>
        <p aria-live="polite" className="flex-1 text-center font-bold">
          {capitalize(formatMonthAndYear(month))}
        </p>
        <MonthButton
          label="Próximo mês"
          isDisabled={countMonthsBetween(currentMonth, month) >= MONTHS_AHEAD}
          onClick={() => setMonth(addMonths(month, 1))}
        >
          <ForwardIcon />
        </MonthButton>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1">
        <p>
          <span className="block text-sm text-muted">Gastos do mês</span>
          <strong className="text-[1.75rem] leading-tight font-extrabold tracking-tight">
            {formatCurrency(committedInCents + budget.everydaySpentInCents)}
          </strong>
        </p>
        {budget.incomeInCents > 0 && (
          <StatusBadge tone="neutral">
            de {formatCurrency(budget.incomeInCents)}
          </StatusBadge>
        )}
      </div>
      <FixedBillsCard
        fixedBills={finances.fixedBills}
        month={month}
        todayDate={todayDate}
      />
      {budget.installmentsInCents > 0 && (
        <Card asChild tone="soft">
          <Link
            href="/parcelas"
            className="flex items-center justify-between gap-3"
          >
            <span className="font-bold">Parcelas do mês</span>
            <span className="flex items-center gap-2 font-bold">
              {formatCurrency(budget.installmentsInCents)}
              <ForwardIcon className="size-4 text-muted" />
            </span>
          </Link>
        </Card>
      )}
      {/* Starts over on each month, so nothing stays expanded by accident. */}
      <EverydayExpensesCard
        key={month}
        expenses={finances.expenses}
        month={month}
        todayDate={todayDate}
      />
      <Button asChild variant="secondary" className="w-full">
        <Link href="/importar">
          <FileIcon />
          Importar extrato
        </Link>
      </Button>
    </div>
  );
}

function MonthButton({
  label,
  isDisabled = false,
  onClick,
  children,
}: {
  label: string;
  isDisabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={isDisabled}
      onClick={onClick}
      className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-soft disabled:cursor-default disabled:opacity-30"
    >
      {children}
    </button>
  );
}
