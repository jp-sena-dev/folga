import type { Finances, InstallmentPlan } from "@/types/finances";
import { addMonths, listMonths } from "./dates";
import { getInstallmentAmountInCents } from "./installments";
import {
  getMonthlyBudget,
  type BudgetStatus,
  type MonthlyBudget,
} from "./monthly-budget";

export type PurchaseSimulation = {
  installmentCount: number;
  firstMonth: string;
  installmentInCents: number;
  status: BudgetStatus;
  /** The affected month with the least money left. */
  tightestMonth: MonthlyBudget;
};

const STATUS_SEVERITY: Record<BudgetStatus, number> = {
  comfortable: 0,
  tight: 1,
  short: 2,
};

/** One payment is made now; installments start next month. */
export function simulatePurchase(
  finances: Finances,
  totalInCents: number,
  installmentCount: number,
  currentMonth: string,
): PurchaseSimulation {
  const isCashPurchase = installmentCount === 1;
  const firstMonth = isCashPurchase ? currentMonth : addMonths(currentMonth, 1);
  const plan: InstallmentPlan = {
    id: "simulation",
    name: "",
    totalInCents,
    installmentCount,
    firstMonth,
    dueDay: 1,
    paidCount: 0,
  };
  const budgets = listMonths(firstMonth, installmentCount).map((month) =>
    getMonthlyBudget(
      finances,
      month,
      currentMonth,
      isCashPurchase ? { cashPurchaseInCents: totalInCents } : { plan },
    ),
  );
  return {
    installmentCount,
    firstMonth,
    installmentInCents: getInstallmentAmountInCents(plan, 0),
    status: budgets.reduce<BudgetStatus>(
      (worst, { status }) =>
        STATUS_SEVERITY[status] > STATUS_SEVERITY[worst] ? status : worst,
      "comfortable",
    ),
    tightestMonth: budgets.reduce((tightest, budget) =>
      budget.leftoverInCents < tightest.leftoverInCents ? budget : tightest,
    ),
  };
}
