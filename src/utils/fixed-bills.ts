import type { FixedBill, Income } from "@/types/finances";
import { getDueDate } from "./dates";
import { sumAmounts } from "./formatting";

export type MonthlyBill = {
  bill: FixedBill;
  dueDate: string;
  /** What was really paid or, until then, the usual amount. */
  amountInCents: number;
  isPaid: boolean;
  isFromStatement: boolean;
};

/** 10% of R$ 5.000 is R$ 500. All registered incomes count. */
export const getIncomeShareInCents = (incomes: Income[], percentage: number) =>
  Math.round((sumAmounts(incomes) * percentage) / 100);

/**
 * Keeps percentage bills equal to their share of the income, including what
 * was marked as paid by hand from the current month on. Earlier months, bills
 * that ended and payments from a statement keep what was really paid.
 */
export const followIncome = (
  fixedBills: FixedBill[],
  incomes: Income[],
  currentMonth: string,
) =>
  fixedBills.map((bill) => {
    if (!bill.incomePercentage || bill.lastMonth !== null) return bill;
    const amountInCents = getIncomeShareInCents(incomes, bill.incomePercentage);
    return {
      ...bill,
      amountInCents,
      payments: bill.payments.map((payment) =>
        payment.month >= currentMonth && payment.importKey === null
          ? { ...payment, amountInCents }
          : payment,
      ),
    };
  });

/** The bills of a month, by due date. */
export function listMonthlyBills(
  fixedBills: FixedBill[],
  month: string,
): MonthlyBill[] {
  return fixedBills
    .filter(
      ({ firstMonth, lastMonth }) =>
        firstMonth <= month && (lastMonth === null || month <= lastMonth),
    )
    .map((bill) => {
      const payment = bill.payments.find((other) => other.month === month);
      return {
        bill,
        dueDate: getDueDate(month, bill.dueDay),
        amountInCents: payment?.amountInCents ?? bill.amountInCents,
        isPaid: Boolean(payment),
        isFromStatement: Boolean(payment?.importKey),
      };
    })
    .sort((first, second) => first.dueDate.localeCompare(second.dueDate));
}
