"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { ExpenseSheet } from "@/components/expense-sheet";
import { FinancesPage } from "@/components/finances-page";
import { FixedBillSheet } from "@/components/fixed-bill-sheet";
import { BackIcon, FileIcon, ForwardIcon, PlusIcon } from "@/components/icons";
import { ReceiptIllustration } from "@/components/illustrations";
import { PageTitle } from "@/components/page-title";
import { StatusBadge } from "@/components/status-badge";
import { StepButton } from "@/components/step-button";
import type { Finances, Income } from "@/types/finances";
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
      {(finances) =>
        hasAnySpending(finances) ? (
          <MonthlyExpenses finances={finances} />
        ) : (
          <NoExpensesYet incomes={finances.incomes} />
        )
      }
    </FinancesPage>
  );
}

const hasAnySpending = ({ expenses, fixedBills, installmentPlans }: Finances) =>
  expenses.length + fixedBills.length + installmentPlans.length > 0;

function NoExpensesYet({ incomes }: { incomes: Income[] }) {
  const [openSheet, setOpenSheet] = useState<"expense" | "bill" | null>(null);
  const closeSheet = () => setOpenSheet(null);
  return (
    <>
      <PageTitle>Gastos</PageTitle>
      <EmptyState
        illustration={<ReceiptIllustration />}
        title="Nenhum gasto ainda"
        description="Lance o que gastou hoje, cadastre as contas que vêm todo mês ou traga tudo do extrato."
      >
        <Button
          variant="accent"
          className="w-full"
          onClick={() => setOpenSheet("expense")}
        >
          <PlusIcon />
          Lançar gasto
        </Button>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => setOpenSheet("bill")}
        >
          <PlusIcon />
          Conta fixa
        </Button>
        <ImportLink />
      </EmptyState>
      {openSheet === "expense" && (
        <ExpenseSheet expenses={[]} onClose={closeSheet} />
      )}
      {openSheet === "bill" && (
        <FixedBillSheet incomes={incomes} onClose={closeSheet} />
      )}
    </>
  );
}

const ImportLink = () => (
  <Button asChild variant="secondary" className="w-full">
    <Link href="/importar">
      <FileIcon />
      Importar extrato
    </Link>
  </Button>
);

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
        <StepButton
          label="Mês anterior"
          onClick={() => setMonth(addMonths(month, -1))}
        >
          <BackIcon />
        </StepButton>
        <p aria-live="polite" className="flex-1 text-center font-bold">
          {capitalize(formatMonthAndYear(month))}
        </p>
        <StepButton
          label="Próximo mês"
          isDisabled={countMonthsBetween(currentMonth, month) >= MONTHS_AHEAD}
          onClick={() => setMonth(addMonths(month, 1))}
        >
          <ForwardIcon />
        </StepButton>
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
        incomes={finances.incomes}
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
      <ImportLink />
    </div>
  );
}
