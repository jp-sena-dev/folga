// Every change the person can make, as pure functions. Each one runs twice: at
// once on what the screen shows, and later on what is saved in Firestore.
import type {
  Expense,
  Finances,
  FixedBill,
  Income,
  InstallmentPlan,
  StatementRule,
} from "@/types/finances";
import { createId } from "./create-id";
import { addMonths, getMonthOfDate, getTodayDate } from "./dates";
import { followIncome, listMonthlyBills } from "./fixed-bills";
import { addStatementLines, type StatementLine } from "./statement-review";

export type FinancesChange = (finances: Finances) => Finances;

/**
 * Bills that are a percentage of the income follow it after every change. With
 * no changes, it only brings them up to date.
 */
export function applyChanges(
  finances: Finances,
  changes: FinancesChange[],
): Finances {
  const changed = changes.reduce((result, change) => change(result), finances);
  return {
    ...changed,
    fixedBills: followIncome(
      changed.fixedBills,
      changed.incomes,
      getMonthOfDate(getTodayDate()),
    ),
  };
}

/** Replaces the item with the same id, or adds it at the end. */
const putItem = <Item extends { id: string }>(items: Item[], item: Item) =>
  items.some(({ id }) => id === item.id)
    ? items.map((other) => (other.id === item.id ? item : other))
    : [...items, item];

const removeItem = <Item extends { id: string }>(
  items: Item[],
  removedId: string,
) => items.filter(({ id }) => id !== removedId);

export const saveIncome =
  (income: Income): FinancesChange =>
  (finances) => ({ ...finances, incomes: putItem(finances.incomes, income) });

export const removeIncome =
  (incomeId: string): FinancesChange =>
  (finances) => ({
    ...finances,
    incomes: removeItem(finances.incomes, incomeId),
  });

export const saveExpense =
  (expense: Expense): FinancesChange =>
  (finances) => ({
    ...finances,
    expenses: putItem(finances.expenses, expense),
  });

export const removeExpense =
  (expenseId: string): FinancesChange =>
  (finances) => ({
    ...finances,
    expenses: removeItem(finances.expenses, expenseId),
  });

/** What the person fills in; the rest of the bill is kept as it was. */
export type FixedBillDetails = Pick<
  FixedBill,
  "id" | "name" | "amountInCents" | "incomePercentage" | "dueDay" | "categoryId"
>;

export const saveFixedBill =
  (details: FixedBillDetails): FinancesChange =>
  (finances) => {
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
  };

/** Leaves from this month on; months already lived keep the bill. */
export const removeFixedBill =
  (billId: string): FinancesChange =>
  (finances) => {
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
  };

export const setFixedBillPaid =
  (billId: string, month: string, isPaid: boolean): FinancesChange =>
  (finances) => {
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
  };

export const saveInstallmentPlan =
  (plan: InstallmentPlan): FinancesChange =>
  (finances) => ({
    ...finances,
    installmentPlans: putItem(finances.installmentPlans, plan),
  });

export const removeInstallmentPlan =
  (planId: string): FinancesChange =>
  (finances) => ({
    ...finances,
    installmentPlans: removeItem(finances.installmentPlans, planId),
  });

export const setPaidInstallmentCount =
  (planId: string, paidCount: number): FinancesChange =>
  (finances) => ({
    ...finances,
    installmentPlans: finances.installmentPlans.map((plan) =>
      plan.id === planId && paidCount >= 0 && paidCount <= plan.installmentCount
        ? { ...plan, paidCount }
        : plan,
    ),
  });

export const saveStatementRule =
  (rule: StatementRule): FinancesChange =>
  (finances) => ({
    ...finances,
    statementRules: putItem(finances.statementRules, rule),
  });

export const removeStatementRule =
  (ruleId: string): FinancesChange =>
  (finances) => ({
    ...finances,
    statementRules: removeItem(finances.statementRules, ruleId),
  });

export const saveMoneySettings =
  (
    settings: Pick<
      Finances,
      "everydayBudgetInCents" | "reserveInCents" | "reserveGoalInCents"
    >,
  ): FinancesChange =>
  (finances) => ({ ...finances, ...settings });

export function importStatement(lines: StatementLine[]): FinancesChange {
  // What is on the screen and what is saved must end up with the same ids.
  const idsByItem = new Map<string, string>();
  const getItemId = (itemKey: string) => {
    const id = idsByItem.get(itemKey) ?? createId();
    idsByItem.set(itemKey, id);
    return id;
  };
  return (finances) => addStatementLines(finances, lines, getItemId);
}
