// The only access point to the person's finances; hooks call these functions.
// Every change returns the finances as they ended up.
import type {
  Expense,
  Finances,
  FixedBill,
  Income,
  InstallmentPlan,
  StatementRule,
} from "@/types/finances";
import { createId } from "@/utils/create-id";
import { addMonths, getMonthOfDate, getTodayDate } from "@/utils/dates";
import { listMonthlyBills } from "@/utils/fixed-bills";
import {
  addStatementLines,
  type StatementLine,
} from "@/utils/statement-review";
import { getCurrentUser } from "./authentication-service";
import { readFinances, updateFinances } from "./finances-store";

async function requireUserId(): Promise<string> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Nobody is signed in.");
  return user.id;
}

const changeFinances = async (getUpdated: (finances: Finances) => Finances) =>
  updateFinances(await requireUserId(), getUpdated);

/** Replaces the item with the same id, or adds it at the end. */
const putItem = <Item extends { id: string }>(items: Item[], item: Item) =>
  items.some(({ id }) => id === item.id)
    ? items.map((other) => (other.id === item.id ? item : other))
    : [...items, item];

const removeItem = <Item extends { id: string }>(
  items: Item[],
  removedId: string,
) => items.filter(({ id }) => id !== removedId);

export const getFinances = async () => readFinances(await requireUserId());

export const saveIncome = (income: Income) =>
  changeFinances((finances) => ({
    ...finances,
    incomes: putItem(finances.incomes, income),
  }));

export const removeIncome = (incomeId: string) =>
  changeFinances((finances) => ({
    ...finances,
    incomes: removeItem(finances.incomes, incomeId),
  }));

export const saveExpense = (expense: Expense) =>
  changeFinances((finances) => ({
    ...finances,
    expenses: putItem(finances.expenses, expense),
  }));

export const removeExpense = (expenseId: string) =>
  changeFinances((finances) => ({
    ...finances,
    expenses: removeItem(finances.expenses, expenseId),
  }));

/** What the person fills in; the rest of the bill is kept as it was. */
export type FixedBillDetails = Pick<
  FixedBill,
  "id" | "name" | "amountInCents" | "dueDay" | "categoryId"
>;

export const saveFixedBill = (details: FixedBillDetails) =>
  changeFinances((finances) => {
    const existingBill = finances.fixedBills.find(
      ({ id }) => id === details.id,
    );
    const bill: FixedBill = {
      firstMonth: getMonthOfDate(getTodayDate()),
      lastMonth: null,
      payments: [],
      statementText: null,
      ...existingBill,
      ...details,
    };
    return { ...finances, fixedBills: putItem(finances.fixedBills, bill) };
  });

/** Leaves from this month on; months already lived keep the bill. */
export const removeFixedBill = (billId: string) =>
  changeFinances((finances) => {
    const currentMonth = getMonthOfDate(getTodayDate());
    const bill = finances.fixedBills.find(({ id }) => id === billId);
    if (!bill) return finances;
    const isPaidThisMonth = bill.payments.some(
      ({ month }) => month === currentMonth,
    );
    const lastMonth = isPaidThisMonth
      ? currentMonth
      : addMonths(currentMonth, -1);
    return {
      ...finances,
      fixedBills:
        lastMonth < bill.firstMonth
          ? removeItem(finances.fixedBills, billId)
          : putItem(finances.fixedBills, { ...bill, lastMonth }),
    };
  });

export const setFixedBillPaid = ({
  billId,
  month,
  isPaid,
}: {
  billId: string;
  month: string;
  isPaid: boolean;
}) =>
  changeFinances((finances) => {
    const monthlyBill = listMonthlyBills(finances.fixedBills, month).find(
      ({ bill }) => bill.id === billId,
    );
    // Same state already, e.g. changed on another device.
    if (!monthlyBill || monthlyBill.isPaid === isPaid) return finances;
    const { bill, amountInCents } = monthlyBill;
    const payments = isPaid
      ? [...bill.payments, { month, amountInCents, importKey: null }]
      : bill.payments.filter((payment) => payment.month !== month);
    return {
      ...finances,
      fixedBills: putItem(finances.fixedBills, { ...bill, payments }),
    };
  });

export const saveInstallmentPlan = (plan: InstallmentPlan) =>
  changeFinances((finances) => ({
    ...finances,
    installmentPlans: putItem(finances.installmentPlans, plan),
  }));

export const removeInstallmentPlan = (planId: string) =>
  changeFinances((finances) => ({
    ...finances,
    installmentPlans: removeItem(finances.installmentPlans, planId),
  }));

export const setPaidInstallmentCount = ({
  planId,
  paidCount,
}: {
  planId: string;
  paidCount: number;
}) =>
  changeFinances((finances) => ({
    ...finances,
    installmentPlans: finances.installmentPlans.map((plan) =>
      plan.id === planId && paidCount >= 0 && paidCount <= plan.installmentCount
        ? { ...plan, paidCount }
        : plan,
    ),
  }));

export const saveStatementRule = (rule: StatementRule) =>
  changeFinances((finances) => ({
    ...finances,
    statementRules: putItem(finances.statementRules, rule),
  }));

export const removeStatementRule = (ruleId: string) =>
  changeFinances((finances) => ({
    ...finances,
    statementRules: removeItem(finances.statementRules, ruleId),
  }));

export const saveMoneySettings = (
  settings: Partial<
    Pick<
      Finances,
      "everydayBudgetInCents" | "reserveInCents" | "reserveGoalInCents"
    >
  >,
) => changeFinances((finances) => ({ ...finances, ...settings }));

export const importStatement = (lines: StatementLine[]) =>
  changeFinances((finances) => addStatementLines(finances, lines, createId));
