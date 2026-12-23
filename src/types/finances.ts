import type { CategoryId } from "@/utils/categories";

// Everything one person keeps in the app. Amounts are always in cents, months
// are "YYYY-MM" and dates are "YYYY-MM-DD".

/** Comes in every month. */
export type Income = {
  id: string;
  name: string;
  amountInCents: number;
};

export type FixedBillPayment = {
  month: string;
  amountInCents: number;
  /** Set when a bank statement marked the bill as paid. */
  importKey: string | null;
};

/** Shows up by itself every month. */
export type FixedBill = {
  id: string;
  name: string;
  /** With a percentage, recalculated whenever the income changes. */
  amountInCents: number;
  /** 10 means 10% of the income. Empty when the amount is always the same. */
  incomePercentage?: number | null;
  dueDay: number;
  categoryId: CategoryId;
  firstMonth: string;
  /** null while the bill has no end. */
  lastMonth: string | null;
  payments: FixedBillPayment[];
  /** Text that identifies the bill in bank statements. */
  statementText: string | null;
};

/** Everyday spending: groceries, transport, leisure… */
export type Expense = {
  id: string;
  date: string;
  description: string;
  amountInCents: number;
  categoryId: CategoryId;
  /** Set when it came from a bank statement, so it is never added twice. */
  importKey: string | null;
};

/** A purchase in installments, or a long financing. */
export type InstallmentPlan = {
  id: string;
  name: string;
  totalInCents: number;
  installmentCount: number;
  firstMonth: string;
  dueDay: number;
  /** Installments are always paid in order. */
  paidCount: number;
};

/** Statement entries containing the text get this category. */
export type StatementRule = {
  id: string;
  text: string;
  categoryId: CategoryId;
  isFixedBill: boolean;
  timesUsed: number;
};

export type Finances = {
  incomes: Income[];
  fixedBills: FixedBill[];
  expenses: Expense[];
  installmentPlans: InstallmentPlan[];
  statementRules: StatementRule[];
  /** How much the person expects to spend on everyday things each month. */
  everydayBudgetInCents: number;
  reserveInCents: number;
  reserveGoalInCents: number;
};

export const EMPTY_FINANCES: Finances = {
  incomes: [],
  fixedBills: [],
  expenses: [],
  installmentPlans: [],
  statementRules: [],
  everydayBudgetInCents: 0,
  reserveInCents: 0,
  reserveGoalInCents: 0,
};
