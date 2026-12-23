import { LargeAmount } from "@/components/large-amount";
import type { Finances } from "@/types/finances";
import {
  formatCurrency,
  formatMonthName,
  formatPercentage,
} from "@/utils/formatting";
import {
  getDailyAllowanceInCents,
  type BudgetStatus,
  type MonthlyBudget,
} from "@/utils/monthly-budget";

const statusClassNames: Record<BudgetStatus, string> = {
  comfortable: "bg-brand",
  tight: "bg-amber",
  short: "bg-danger-fill",
};

function describeBudget(
  finances: Finances,
  budget: MonthlyBudget,
  todayDate: string,
): string {
  if (budget.incomeInCents === 0)
    return "Cadastre quanto você ganha para saber quanto sobra.";
  if (budget.leftoverInCents < 0)
    return "O que sai este mês é maior do que o que entra.";
  const dailyAllowance = getDailyAllowanceInCents(finances, budget, todayDate);
  const allowance =
    dailyAllowance > 0
      ? `Dá para gastar ${formatCurrency(dailyAllowance)} por dia até o fim do mês.`
      : "O dia a dia já chegou no limite deste mês.";
  return budget.status === "short"
    ? `Parcelas levam ${formatPercentage(budget.debtRatio)} da renda. ${allowance}`
    : allowance;
}

/** The answer the person opens the app for: will there be money left? */
export function BudgetHero({
  finances,
  budget,
  todayDate,
  showsBreakdown,
}: {
  finances: Finances;
  budget: MonthlyBudget;
  todayDate: string;
  showsBreakdown: boolean;
}) {
  const hasIncome = budget.incomeInCents > 0;
  const isShort = hasIncome && budget.leftoverInCents < 0;
  const monthName = formatMonthName(budget.month);
  let label = `Vai sobrar em ${monthName}`;
  if (isShort) label = `Vai faltar em ${monthName}`;
  if (!hasIncome) label = `Vai sair em ${monthName}`;

  return (
    <section
      className={`rounded-[1.625rem] p-5 text-on-brand ${hasIncome ? statusClassNames[budget.status] : "bg-amber"}`}
    >
      <h2 className="font-semibold">{label}</h2>
      <LargeAmount
        amountInCents={Math.abs(budget.leftoverInCents)}
        maxSizeInRem={2.75}
      />
      <p className="mt-1.5 font-semibold">
        {describeBudget(finances, budget, todayDate)}
      </p>
      {showsBreakdown && (
        <dl className="mt-4 grid grid-cols-2 gap-2 min-[400px]:grid-cols-4">
          {[
            { term: "Entra", amount: budget.incomeInCents },
            { term: "Contas fixas", amount: budget.fixedBillsInCents },
            { term: "Parcelas", amount: budget.installmentsInCents },
            { term: "Dia a dia", amount: budget.everydayInCents },
          ].map(({ term, amount }) => (
            <div
              key={term}
              className="rounded-[0.875rem] bg-white/40 px-3 py-2"
            >
              <dt className="text-[0.8125rem] font-semibold">{term}</dt>
              <dd className="font-bold break-words">
                {formatCurrency(amount)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
