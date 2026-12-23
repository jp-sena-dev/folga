import type { FixedBill } from "@/types/finances";
import { getDueDate } from "./dates";

export type MonthlyBill = {
  bill: FixedBill;
  dueDate: string;
  /** What was really paid or, until then, the usual amount. */
  amountInCents: number;
  isPaid: boolean;
  isFromStatement: boolean;
};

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
