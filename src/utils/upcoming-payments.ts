import type { Finances } from "@/types/finances";
import type { CategoryId } from "./categories";
import { addMonths, getMonthOfDate } from "./dates";
import { listMonthlyBills } from "./fixed-bills";
import { getInstallmentOfMonth } from "./installments";

export type UpcomingPayment = {
  id: string;
  name: string;
  dueDate: string;
  amountInCents: number;
  /** null for installments. */
  categoryId: CategoryId | null;
};

/** Unpaid bills and installments of this month and the next, by due date. */
export function listUpcomingPayments(
  finances: Finances,
  todayDate: string,
): UpcomingPayment[] {
  const currentMonth = getMonthOfDate(todayDate);
  return [currentMonth, addMonths(currentMonth, 1)]
    .flatMap((month): UpcomingPayment[] => [
      ...listMonthlyBills(finances.fixedBills, month)
        .filter(({ isPaid }) => !isPaid)
        .map(({ bill, dueDate, amountInCents }) => ({
          id: `${bill.id}-${month}`,
          name: bill.name,
          dueDate,
          amountInCents,
          categoryId: bill.categoryId,
        })),
      ...finances.installmentPlans.flatMap((plan) => {
        const installment = getInstallmentOfMonth(plan, month);
        if (!installment || installment.isPaid) return [];
        return [
          {
            id: `${plan.id}-${month}`,
            name: `${plan.name} (${installment.index + 1}/${plan.installmentCount})`,
            dueDate: installment.dueDate,
            amountInCents: installment.amountInCents,
            categoryId: null,
          },
        ];
      }),
    ])
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate));
}
