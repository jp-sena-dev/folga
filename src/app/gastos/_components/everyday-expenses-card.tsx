"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CategoryIcon } from "@/components/category-icon";
import { EmptyState } from "@/components/empty-state";
import { ExpenseSheet } from "@/components/expense-sheet";
import { PlusIcon } from "@/components/icons";
import { MoneyRow } from "@/components/money-row";
import type { Expense } from "@/types/finances";
import { getCategoryLabel } from "@/utils/categories";
import { addDays, getMonthOfDate } from "@/utils/dates";
import {
  formatCurrency,
  formatMonthName,
  sumAmounts,
} from "@/utils/formatting";
import { listExpensesOfMonth } from "@/utils/monthly-budget";

const DAYS_SHOWN_AT_FIRST = 7;

/** Newest day first. */
function groupByDay(expenses: Expense[]) {
  const expensesByDay = new Map<string, Expense[]>();
  for (const expense of expenses)
    expensesByDay.set(expense.date, [
      expense,
      ...(expensesByDay.get(expense.date) ?? []),
    ]);
  return [...expensesByDay].sort(([first], [second]) =>
    second.localeCompare(first),
  );
}

function describeDay(date: string, todayDate: string): string {
  const day = `${Number(date.slice(8))} de ${formatMonthName(date).slice(0, 3)}`;
  if (date === todayDate) return `Hoje, ${day}`;
  if (date === addDays(todayDate, -1)) return `Ontem, ${day}`;
  return day;
}

export function EverydayExpensesCard({
  expenses,
  month,
  todayDate,
}: {
  expenses: Expense[];
  month: string;
  todayDate: string;
}) {
  const [openSheet, setOpenSheet] = useState<{ expense?: Expense } | null>(
    null,
  );
  const [showsAllDays, setShowsAllDays] = useState(false);
  const monthExpenses = listExpensesOfMonth(expenses, month);
  const days = groupByDay(monthExpenses);
  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-tight">Dia a dia</h2>
        <span className="shrink-0 text-sm text-muted">
          {formatCurrency(sumAmounts(monthExpenses))}
        </span>
      </div>
      {days.length === 0 && (
        <EmptyState
          isCompact
          title={`Nenhum gasto em ${formatMonthName(month)}`}
          description="Lance um por um ou importe o extrato do banco."
        />
      )}
      {days
        .slice(0, showsAllDays ? undefined : DAYS_SHOWN_AT_FIRST)
        .map(([date, dayExpenses]) => (
          <section key={date} className="mt-3">
            <h3 className="text-sm font-bold text-muted">
              {describeDay(date, todayDate)}
            </h3>
            <ul className="divide-y divide-line">
              {dayExpenses.map((expense) => {
                const categoryLabel = getCategoryLabel(expense.categoryId);
                return (
                  <li key={expense.id}>
                    <MoneyRow
                      icon={<CategoryIcon categoryId={expense.categoryId} />}
                      title={expense.description || categoryLabel}
                      detail={expense.description ? categoryLabel : undefined}
                      amountInCents={expense.amountInCents}
                      onOpen={() => setOpenSheet({ expense })}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      {days.length > DAYS_SHOWN_AT_FIRST && (
        <Button
          variant="text"
          className="mt-1 w-full"
          onClick={() => setShowsAllDays(!showsAllDays)}
        >
          {showsAllDays ? "Mostrar menos" : `Ver os ${days.length} dias`}
        </Button>
      )}
      <Button className="mt-3 w-full" onClick={() => setOpenSheet({})}>
        <PlusIcon />
        Lançar gasto
      </Button>
      {openSheet && (
        <ExpenseSheet
          expenses={expenses}
          existingExpense={openSheet.expense}
          // So what is added while looking at another month shows up there.
          initialValues={{
            date:
              month === getMonthOfDate(todayDate) ? todayDate : `${month}-01`,
          }}
          onClose={() => setOpenSheet(null)}
        />
      )}
    </Card>
  );
}
