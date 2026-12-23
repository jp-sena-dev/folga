// How much is left in each month. Pure rules: no storage, no React.
import type { Expense, Finances, InstallmentPlan } from "@/types/finances";
import type { CategoryId } from "./categories";
import { addMonths, countDaysInMonth, getMonthOfDate } from "./dates";
import { listMonthlyBills } from "./fixed-bills";
import { sumAmounts } from "./formatting";
import { getInstallmentOfMonth } from "./installments";

/** Up to 30% of the income in installments is healthy; above 40% is too much. */
export const HEALTHY_DEBT_RATIO = 0.3;
export const EXCESSIVE_DEBT_RATIO = 0.4;
/** Less than this share of the income left over makes a month tight. */
const COMFORTABLE_LEFTOVER_RATIO = 0.1;
const MONTHS_IN_EVERYDAY_AVERAGE = 3;

export type BudgetStatus = "comfortable" | "tight" | "short";

export type MonthlyBudget = {
  month: string;
  incomeInCents: number;
  fixedBillsInCents: number;
  installmentsInCents: number;
  /** Everyday spending recorded so far. */
  everydaySpentInCents: number;
  /** What the month should reach: recorded or expected, whichever is higher. */
  everydayInCents: number;
  /** Negative when money is missing. */
  leftoverInCents: number;
  /** Share of the income that goes to installments. */
  debtRatio: number;
  status: BudgetStatus;
};

export const listExpensesOfMonth = (expenses: Expense[], month: string) =>
  expenses.filter(({ date }) => getMonthOfDate(date) === month);

/** The person's own estimate or, without one, the average of recent months. */
export function getExpectedEverydayInCents(
  finances: Finances,
  currentMonth: string,
): number {
  if (finances.everydayBudgetInCents > 0) return finances.everydayBudgetInCents;
  const recentTotals = Array.from(
    { length: MONTHS_IN_EVERYDAY_AVERAGE },
    (_, index) =>
      sumAmounts(
        listExpensesOfMonth(
          finances.expenses,
          addMonths(currentMonth, -index - 1),
        ),
      ),
  ).filter((total) => total > 0);
  if (recentTotals.length === 0) return 0;
  return Math.round(
    recentTotals.reduce((sum, total) => sum + total, 0) / recentTotals.length,
  );
}

/** Compared as shown: 30,3% appears as "30%", which is still healthy. */
const roundToPercentage = (ratio: number) => Math.round(ratio * 100) / 100;

function getStatus(
  leftoverInCents: number,
  incomeInCents: number,
  debtRatio: number,
): BudgetStatus {
  if (leftoverInCents < 0 || debtRatio > EXCESSIVE_DEBT_RATIO) return "short";
  if (
    leftoverInCents < incomeInCents * COMFORTABLE_LEFTOVER_RATIO ||
    debtRatio > HEALTHY_DEBT_RATIO
  )
    return "tight";
  return "comfortable";
}

/** Paid ahead of time leaves out: that money no longer leaves in the future. */
export const listInstallmentsOfMonth = (
  plans: InstallmentPlan[],
  month: string,
  currentMonth: string,
) =>
  plans.flatMap((plan) => {
    const installment = getInstallmentOfMonth(plan, month);
    return installment && !(installment.isPaid && month > currentMonth)
      ? [{ ...installment, plan }]
      : [];
  });

/** What already left the pocket: paid bills and installments, plus expenses. */
export function getSpentSoFar(
  { fixedBills, installmentPlans, expenses }: Finances,
  month: string,
) {
  const billsInCents = sumAmounts(
    listMonthlyBills(fixedBills, month).filter(({ isPaid }) => isPaid),
  );
  const installmentsInCents = sumAmounts(
    listInstallmentsOfMonth(installmentPlans, month, month).filter(
      ({ isPaid }) => isPaid,
    ),
  );
  const everydayInCents = sumAmounts(listExpensesOfMonth(expenses, month));
  return {
    billsInCents,
    installmentsInCents,
    everydayInCents,
    totalInCents: billsInCents + installmentsInCents + everydayInCents,
  };
}

/** The extras answer "what if I bought this?" without saving anything. */
export function getMonthlyBudget(
  finances: Finances,
  month: string,
  currentMonth: string,
  extras: { plan?: InstallmentPlan; cashPurchaseInCents?: number } = {},
): MonthlyBudget {
  const incomeInCents = sumAmounts(finances.incomes);
  const fixedBillsInCents = sumAmounts(
    listMonthlyBills(finances.fixedBills, month),
  );
  const plans = extras.plan
    ? [...finances.installmentPlans, extras.plan]
    : finances.installmentPlans;
  const installmentsInCents = sumAmounts(
    listInstallmentsOfMonth(plans, month, currentMonth),
  );
  const everydaySpentInCents = sumAmounts(
    listExpensesOfMonth(finances.expenses, month),
  );
  const everydayInCents =
    (month < currentMonth
      ? everydaySpentInCents
      : Math.max(
          everydaySpentInCents,
          getExpectedEverydayInCents(finances, currentMonth),
        )) + (extras.cashPurchaseInCents ?? 0);
  const leftoverInCents =
    incomeInCents - fixedBillsInCents - installmentsInCents - everydayInCents;
  const debtRatio =
    incomeInCents > 0
      ? roundToPercentage(installmentsInCents / incomeInCents)
      : Number(installmentsInCents > 0);
  return {
    month,
    incomeInCents,
    fixedBillsInCents,
    installmentsInCents,
    everydaySpentInCents,
    everydayInCents,
    leftoverInCents,
    debtRatio,
    status: getStatus(leftoverInCents, incomeInCents, debtRatio),
  };
}

/**
 * How much may still go to everyday things each day, today included. With an
 * expected amount, it splits what is left of it; without one, the leftover.
 */
export function getDailyAllowanceInCents(
  finances: Finances,
  budget: MonthlyBudget,
  todayDate: string,
): number {
  const expectedInCents = getExpectedEverydayInCents(finances, budget.month);
  const availableInCents =
    expectedInCents > 0
      ? Math.min(
          expectedInCents - budget.everydaySpentInCents,
          // Never suggests money the month does not have.
          budget.leftoverInCents +
            budget.everydayInCents -
            budget.everydaySpentInCents,
        )
      : budget.leftoverInCents;
  const remainingDays =
    countDaysInMonth(budget.month) - Number(todayDate.slice(8, 10)) + 1;
  return Math.max(0, Math.floor(availableInCents / remainingDays));
}

/** Largest first. */
export function sumExpensesByCategory(expenses: Expense[]) {
  const totals = new Map<CategoryId, number>();
  for (const { categoryId, amountInCents } of expenses)
    totals.set(categoryId, (totals.get(categoryId) ?? 0) + amountInCents);
  return [...totals]
    .map(([categoryId, amountInCents]) => ({ categoryId, amountInCents }))
    .sort((first, second) => second.amountInCents - first.amountInCents);
}
