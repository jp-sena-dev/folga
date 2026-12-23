// Looks at many months at once. Pure rules: no storage, no React.
import type { Finances, InstallmentPlan } from "@/types/finances";
import {
  addMonths,
  countMonthsBetween,
  getMonthOfDate,
  getYearOfMonth,
  listMonths,
} from "./dates";
import {
  getInstallmentAmountInCents,
  getLastMonth,
  getRemainingInCents,
} from "./installments";
import {
  getMonthlyBudget,
  HEALTHY_DEBT_RATIO,
  type MonthlyBudget,
} from "./monthly-budget";

/** The next months from now on, or one whole year. */
export type ForecastPeriod =
  { kind: "next"; monthCount: number } | { kind: "year"; year: number };

const MONTHS_IN_YEAR = 12;
const YEARS_AHEAD = 5;

export const listPeriodMonths = (
  period: ForecastPeriod,
  currentMonth: string,
) =>
  period.kind === "next"
    ? listMonths(currentMonth, period.monthCount)
    : listMonths(`${period.year}-01`, MONTHS_IN_YEAR);

/** Before this month nothing was recorded, so there is nothing to show. */
export const getFirstRecordedMonth = (
  { fixedBills, expenses }: Finances,
  currentMonth: string,
) =>
  [
    ...fixedBills.map(({ firstMonth }) => firstMonth),
    ...expenses.map(({ date }) => getMonthOfDate(date)),
  ].reduce(
    (earliest, month) => (month < earliest ? month : earliest),
    currentMonth,
  );

/** From the first year with records to the one of the last installment. */
export function getYearRange(finances: Finances, currentMonth: string) {
  const lastYears = finances.installmentPlans.map((plan) =>
    getYearOfMonth(getLastMonth(plan)),
  );
  return {
    firstYear: getYearOfMonth(getFirstRecordedMonth(finances, currentMonth)),
    lastYear: Math.max(
      getYearOfMonth(currentMonth) + YEARS_AHEAD,
      ...lastYears,
    ),
  };
}

/** Leaves out the months before the first record. */
export function listBudgets(
  finances: Finances,
  months: string[],
  currentMonth: string,
): MonthlyBudget[] {
  const firstRecordedMonth = getFirstRecordedMonth(finances, currentMonth);
  return months
    .filter((month) => month >= firstRecordedMonth)
    .map((month) => getMonthlyBudget(finances, month, currentMonth));
}

export const getOutgoingInCents = (budget: MonthlyBudget) =>
  budget.fixedBillsInCents +
  budget.installmentsInCents +
  budget.everydayInCents;

export function sumBudgets(budgets: MonthlyBudget[]) {
  const sum = (getAmount: (budget: MonthlyBudget) => number) =>
    budgets.reduce((total, budget) => total + getAmount(budget), 0);
  return {
    incomeInCents: sum(({ incomeInCents }) => incomeInCents),
    outgoingInCents: sum(getOutgoingInCents),
    leftoverInCents: sum(({ leftoverInCents }) => leftoverInCents),
  };
}

export const findTightestMonth = (budgets: MonthlyBudget[]) =>
  budgets.reduce((tightest, budget) =>
    budget.leftoverInCents < tightest.leftoverInCents ? budget : tightest,
  );

/** How much fits in new installments each month before it gets heavy. */
export const getDebtRoomInCents = ({
  incomeInCents,
  installmentsInCents,
}: MonthlyBudget) =>
  Math.max(
    0,
    Math.round(incomeInCents * HEALTHY_DEBT_RATIO) - installmentsInCents,
  );

/** The first month from now on whose installments weigh little again. */
export function findHealthyDebtMonth(
  finances: Finances,
  currentMonth: string,
): string | null {
  const lastMonth = finances.installmentPlans
    .map(getLastMonth)
    .reduce((latest, month) => (month > latest ? month : latest), currentMonth);
  // The month after the last installment owes nothing, so there is always one.
  const monthCount = countMonthsBetween(currentMonth, lastMonth) + 2;
  return (
    listMonths(currentMonth, monthCount).find(
      (month) =>
        getMonthlyBudget(finances, month, currentMonth).debtRatio <=
        HEALTHY_DEBT_RATIO,
    ) ?? null
  );
}

export type InstallmentSpan = {
  plan: InstallmentPlan;
  /** Positions inside the period, both included. */
  firstIndex: number;
  lastIndex: number;
  continuesAfter: boolean;
};

/** Which months of the period each unpaid plan takes, first to end first. */
export function listInstallmentSpans(
  plans: InstallmentPlan[],
  months: string[],
): InstallmentSpan[] {
  const finalIndex = months.length - 1;
  return plans
    .filter((plan) => getRemainingInCents(plan) > 0)
    .map((plan) => ({
      plan,
      start: countMonthsBetween(months[0], plan.firstMonth),
      end: countMonthsBetween(months[0], getLastMonth(plan)),
    }))
    .filter(({ start, end }) => start <= finalIndex && end >= 0)
    .sort((first, second) => first.end - second.end)
    .map(({ plan, start, end }) => ({
      plan,
      firstIndex: Math.max(0, start),
      lastIndex: Math.min(finalIndex, end),
      continuesAfter: end > finalIndex,
    }));
}

export type MoneyBack = {
  /** The first month without these installments. */
  month: string;
  planNames: string[];
  amountInCents: number;
};

/** How much each month gets back as the installments end, soonest first. */
export function listMoneyBack(
  plans: InstallmentPlan[],
  currentMonth: string,
): MoneyBack[] {
  const moneyBackByMonth = new Map<string, MoneyBack>();
  for (const plan of plans) {
    if (getRemainingInCents(plan) === 0) continue;
    const month = addMonths(getLastMonth(plan), 1);
    // Late installments: they are over, but still have to be paid.
    if (month <= currentMonth) continue;
    const { planNames, amountInCents } = moneyBackByMonth.get(month) ?? {
      planNames: [],
      amountInCents: 0,
    };
    moneyBackByMonth.set(month, {
      month,
      planNames: [...planNames, plan.name],
      amountInCents: amountInCents + getInstallmentAmountInCents(plan, 0),
    });
  }
  return [...moneyBackByMonth.values()].sort((first, second) =>
    first.month.localeCompare(second.month),
  );
}
