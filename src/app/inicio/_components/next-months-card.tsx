import { Card } from "@/components/card";
import type { Finances } from "@/types/finances";
import { listMonths } from "@/utils/dates";
import {
  capitalize,
  formatCompactAmount,
  formatCurrency,
  formatMonthName,
} from "@/utils/formatting";
import { getMonthlyBudget, type BudgetStatus } from "@/utils/monthly-budget";

const MONTHS_SHOWN = 6;

const barClassNames: Record<BudgetStatus, string> = {
  comfortable: "bg-brand",
  tight: "bg-amber",
  short: "bg-danger-fill",
};

export function NextMonthsCard({
  finances,
  currentMonth,
}: {
  finances: Finances;
  currentMonth: string;
}) {
  if (finances.incomes.length === 0) return null;
  const budgets = listMonths(currentMonth, MONTHS_SHOWN).map((month) =>
    getMonthlyBudget(finances, month, currentMonth),
  );
  const largestAmount = Math.max(
    1,
    ...budgets.map(({ leftoverInCents }) => Math.abs(leftoverInCents)),
  );
  const tightestMonth = budgets.reduce((tightest, budget) =>
    budget.leftoverInCents < tightest.leftoverInCents ? budget : tightest,
  );
  const monthName = capitalize(formatMonthName(tightestMonth.month));

  return (
    <Card>
      <h2 className="text-lg font-extrabold tracking-tight">
        Próximos 6 meses
      </h2>
      <p className="text-sm text-muted">
        Quanto sobra em cada mês, já com as parcelas.
      </p>
      <ul className="mt-4 flex items-end gap-2">
        {budgets.map(({ month, leftoverInCents, status }) => (
          <li key={month} className="min-w-0 flex-1 text-center">
            <span className="sr-only">
              {formatMonthName(month)}:{" "}
              {leftoverInCents < 0 ? "faltam" : "sobram"}{" "}
              {formatCurrency(Math.abs(leftoverInCents))}
            </span>
            <span aria-hidden>
              <span
                className={`block text-xs font-bold ${leftoverInCents < 0 ? "text-danger" : ""}`}
              >
                {formatCompactAmount(leftoverInCents)}
              </span>
              <span
                className={`mt-1 block rounded-t-md rounded-b-[3px] ${barClassNames[status]}`}
                style={{
                  height: `${Math.max(4, (Math.abs(leftoverInCents) / largestAmount) * 96)}px`,
                }}
              />
              <span className="mt-1 block text-xs text-muted">
                {formatMonthName(month).slice(0, 3)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {tightestMonth.status !== "comfortable" && (
        <p
          className={`mt-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${tightestMonth.leftoverInCents < 0 ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning"}`}
        >
          {tightestMonth.leftoverInCents < 0
            ? `${monthName} é o mês mais apertado: faltam ${formatCurrency(-tightestMonth.leftoverInCents)}.`
            : `${monthName} é o mês mais apertado: sobram ${formatCurrency(tightestMonth.leftoverInCents)}.`}
        </p>
      )}
    </Card>
  );
}
