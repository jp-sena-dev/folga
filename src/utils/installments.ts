// Pure business rules: nothing here touches storage or React.
import type { InstallmentPlan } from "@/types/finances";
import { addMonths, countMonthsBetween, getDueDate } from "./dates";

/** Longer plans are financings, too long for one segment per installment. */
const LONGEST_PURCHASE = 24;

export const isFinancing = (plan: InstallmentPlan) =>
  plan.installmentCount > LONGEST_PURCHASE;

/** Equal installments; the rounding difference goes into the last one. */
export function getInstallmentAmountInCents(
  {
    totalInCents,
    installmentCount,
  }: Pick<InstallmentPlan, "totalInCents" | "installmentCount">,
  installmentIndex: number,
): number {
  const regularAmount = Math.floor(totalInCents / installmentCount);
  return installmentIndex === installmentCount - 1
    ? totalInCents - regularAmount * (installmentCount - 1)
    : regularAmount;
}

export type Installment = {
  index: number;
  month: string;
  dueDate: string;
  amountInCents: number;
  isPaid: boolean;
};

function getInstallment(plan: InstallmentPlan, index: number): Installment {
  const month = addMonths(plan.firstMonth, index);
  return {
    index,
    month,
    dueDate: getDueDate(month, plan.dueDay),
    amountInCents: getInstallmentAmountInCents(plan, index),
    isPaid: index < plan.paidCount,
  };
}

/** null when the plan has no installment in the month. */
export function getInstallmentOfMonth(
  plan: InstallmentPlan,
  month: string,
): Installment | null {
  const index = countMonthsBetween(plan.firstMonth, month);
  return index >= 0 && index < plan.installmentCount
    ? getInstallment(plan, index)
    : null;
}

/** null once everything is paid. */
export const getNextInstallment = (plan: InstallmentPlan) =>
  plan.paidCount < plan.installmentCount
    ? getInstallment(plan, plan.paidCount)
    : null;

export const getLastMonth = (plan: InstallmentPlan) =>
  addMonths(plan.firstMonth, plan.installmentCount - 1);

export function getRemainingInCents(plan: InstallmentPlan): number {
  if (plan.paidCount >= plan.installmentCount) return 0;
  return (
    plan.totalInCents - plan.paidCount * getInstallmentAmountInCents(plan, 0)
  );
}

/** How many installments were already due before the given month. */
export const countInstallmentsBefore = (
  plan: Pick<InstallmentPlan, "firstMonth" | "installmentCount">,
  month: string,
) =>
  Math.min(
    plan.installmentCount,
    Math.max(0, countMonthsBetween(plan.firstMonth, month)),
  );
