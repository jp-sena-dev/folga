import { FuturePreview } from "@/components/future-preview";
import type { Finances } from "@/types/finances";
import { listMonths } from "@/utils/dates";
import {
  capitalize,
  formatCurrency,
  formatMonthAndYear,
  formatMonthName,
} from "@/utils/formatting";
import {
  findTightestMonth,
  listBudgets,
  sumBudgets,
} from "@/utils/month-forecast";
import { EmptyCard } from "./empty-card";

const MONTHS_SHOWN = 6;
const TITLE = "Prévia dos próximos 6 meses";

export function NextMonthsCard({
  finances,
  currentMonth,
}: {
  finances: Finances;
  currentMonth: string;
}) {
  if (finances.incomes.length === 0)
    return (
      <EmptyCard
        title={TITLE}
        description="Cadastre sua renda para ver quanto sobra em cada mês."
        link={{ href: "/mais", label: "Cadastrar renda" }}
      />
    );
  const months = listMonths(currentMonth, MONTHS_SHOWN);
  const budgets = listBudgets(finances, months, currentMonth);
  const tightest = findTightestMonth(budgets);
  const { leftoverInCents: totalInCents } = sumBudgets(budgets);
  const monthName = capitalize(formatMonthName(tightest.month));

  return (
    <FuturePreview
      title={TITLE}
      description={`Sua renda de ${formatCurrency(tightest.incomeInCents)} por mês, já com as contas e parcelas que você tem.`}
      budgets={budgets}
      plans={finances.installmentPlans}
      currentMonth={currentMonth}
    >
      {tightest.status !== "comfortable" && (
        <p
          className={`mt-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold ${tightest.leftoverInCents < 0 ? "bg-danger-soft text-danger" : "bg-warning-soft text-warning"}`}
        >
          {monthName} é o mês mais apertado:{" "}
          {tightest.leftoverInCents < 0 ? "faltam" : "sobram"}{" "}
          {formatCurrency(Math.abs(tightest.leftoverInCents))}.
        </p>
      )}
      {totalInCents > 0 && (
        <p className="mt-3 text-sm text-muted">
          Guardando tudo o que sobra, em{" "}
          {formatMonthAndYear(months[months.length - 1])} você teria{" "}
          <strong className="text-ink">{formatCurrency(totalInCents)}</strong>.
        </p>
      )}
    </FuturePreview>
  );
}
