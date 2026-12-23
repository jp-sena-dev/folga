import type { Finances } from "@/types/finances";
import type { CategoryId } from "./categories";
import { addMonths, getMonthOfDate } from "./dates";
import { listMonthlyBills } from "./fixed-bills";
import { getInstallmentOfMonth } from "./installments";

export type ScheduledPayment = {
  id: string;
  name: string;
  dueDate: string;
  amountInCents: number;
  /** null for installments. */
  categoryId: CategoryId | null;
  isPaid: boolean;
};

/** Bills and installments of the month, paid or not, by due date. */
export const listPaymentsOfMonth = (
  { fixedBills, installmentPlans }: Finances,
  month: string,
): ScheduledPayment[] =>
  [
    ...listMonthlyBills(fixedBills, month).map(
      ({ bill, dueDate, amountInCents, isPaid }) => ({
        id: `${bill.id}-${month}`,
        name: bill.name,
        dueDate,
        amountInCents,
        categoryId: bill.categoryId,
        isPaid,
      }),
    ),
    ...installmentPlans.flatMap((plan) => {
      const installment = getInstallmentOfMonth(plan, month);
      if (!installment) return [];
      return [
        {
          id: `${plan.id}-${month}`,
          name: `${plan.name} (${installment.index + 1}/${plan.installmentCount})`,
          dueDate: installment.dueDate,
          amountInCents: installment.amountInCents,
          categoryId: null,
          isPaid: installment.isPaid,
        },
      ];
    }),
  ].sort((first, second) => first.dueDate.localeCompare(second.dueDate));

/** What is still unpaid this month and the next. */
export function listUpcomingPayments(
  finances: Finances,
  todayDate: string,
): ScheduledPayment[] {
  const currentMonth = getMonthOfDate(todayDate);
  return [currentMonth, addMonths(currentMonth, 1)].flatMap((month) =>
    listPaymentsOfMonth(finances, month).filter(({ isPaid }) => !isPaid),
  );
}
