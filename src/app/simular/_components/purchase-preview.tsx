"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { FuturePreview } from "@/components/future-preview";
import type { Finances } from "@/types/finances";
import { listMonths } from "@/utils/dates";
import { formatCurrency, formatMonthAndYear } from "@/utils/formatting";
import { listBudgets, sumBudgets } from "@/utils/month-forecast";
import {
  getPurchaseInCents,
  type PurchaseSimulation,
} from "@/utils/purchase-simulation";

const FEWEST_MONTHS = 6;
const MOST_MONTHS = 24;

const describeTotal = (leftoverInCents: number) =>
  `${leftoverInCents < 0 ? "faltam" : "sobram"} ${formatCurrency(Math.abs(leftoverInCents))}`;

/** The next months as they would be with the purchase, until it is paid. */
export function PurchasePreview({
  finances,
  simulation: { plan, installmentCount },
  purchaseName,
  currentMonth,
}: {
  finances: Finances;
  simulation: PurchaseSimulation;
  /** May be empty. */
  purchaseName: string;
  currentMonth: string;
}) {
  const [showsEveryMonth, setShowsEveryMonth] = useState(false);
  // This month, the installments and the first month free of them.
  const monthCount = Math.min(
    MOST_MONTHS,
    Math.max(FEWEST_MONTHS, installmentCount + 2),
  );
  const months = listMonths(
    currentMonth,
    showsEveryMonth ? monthCount : FEWEST_MONTHS,
  );
  const budgets = listBudgets(finances, months, currentMonth);
  const { leftoverInCents } = sumBudgets(budgets);
  const paidInCents = months.reduce(
    (total, month) => total + getPurchaseInCents(plan, month),
    0,
  );
  const lastMonth = formatMonthAndYear(months[months.length - 1]);

  return (
    <FuturePreview
      title="Prévia com essa compra"
      description="Como ficam os próximos meses se você comprar agora."
      budgets={budgets}
      plans={finances.installmentPlans}
      currentMonth={currentMonth}
      purchase={{ ...plan, name: purchaseName || "Essa compra" }}
    >
      <p className="mt-3 text-sm text-muted">
        Somando tudo até {lastMonth},{" "}
        {describeTotal(leftoverInCents - paidInCents)}. Sem a compra,{" "}
        {describeTotal(leftoverInCents)}.
      </p>
      {monthCount > FEWEST_MONTHS && (
        <Button
          variant="secondary"
          className="mt-3 w-full"
          onClick={() => setShowsEveryMonth(!showsEveryMonth)}
        >
          {showsEveryMonth ? "Ver menos meses" : `Ver ${monthCount} meses`}
        </Button>
      )}
    </FuturePreview>
  );
}
