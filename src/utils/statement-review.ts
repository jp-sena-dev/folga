// Turns statement entries into lines the person reviews before saving.
import type {
  Expense,
  Finances,
  FixedBill,
  StatementRule,
} from "@/types/finances";
import type { CategoryId } from "./categories";
import { getMonthOfDate } from "./dates";
import { capitalize } from "./formatting";
import { getInstallmentOfMonth } from "./installments";
import type { StatementEntry, StatementKind } from "./statement-file";

export type StatementLine = {
  /** The same entry gets the same key every time its file is read. */
  key: string;
  date: string;
  description: string;
  amountInCents: number;
  /** null while the person has not chosen one. */
  categoryId: CategoryId | null;
  isFixedBill: boolean;
  /** Text shared by entries of the same place; becomes the rule's text. */
  ruleText: string;
  /** Rule that recognized the entry, if any. */
  ruleId: string | null;
  shouldRemember: boolean;
  isSelected: boolean;
  /** Why the line starts unselected. */
  skipReason: string | null;
};

/** Common places, so the first import is not all up to the person. */
const KNOWN_PLACES: [RegExp, CategoryId][] = [
  [
    /IFOOD|RAPPI|RESTAURANTE|LANCHONETE|PIZZARIA|PADARIA|MCDONALD|BURGER/,
    "eating-out",
  ],
  [
    /\bUBER\b|\b99 ?(APP|POP|TAXI)|METRO\b|\bPOSTO\b|IPIRANGA|\bSHELL\b|ESTACIONAMENTO|SEM PARAR/,
    "transport",
  ],
  [
    /CARREFOUR|SUPERMERCADO|MERCADO(?! ?(PAGO|LIVRE))|ATACAD|ASSAI|PAO DE ACUCAR|HORTIFRUTI/,
    "groceries",
  ],
  [/DROGARIA|DROGASIL|DROGA ?RAIA|FARMACIA|PAGUE MENOS/, "health"],
  [
    /NETFLIX|SPOTIFY|DISNEY|PRIME ?VIDEO|\bHBO\b|YOUTUBE|GLOBOPLAY/,
    "streaming",
  ],
  [/CINEMA|CINEMARK|INGRESSO|STEAM\b|PLAYSTATION/, "leisure"],
  [
    /MERCADO ?LIVRE|MERCADOLIVRE|AMAZON|SHOPEE|MAGALU|ALIEXPRESS|SHEIN/,
    "shopping",
  ],
];

const CARD_BILL_PAYMENT = /(PAGAMENTO|PGTO|PAGTO|PAG)\b.*(FATURA|CARTAO)/;
const SAVED_MONEY = /\bAPLICACAO\b|\bRDB\b|\bCDB\b|POUPANCA/;

/** Uppercase, no accents, single spaces: how texts are compared. */
export const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/\s+/g, " ")
    .trim();

/** "DROGASIL 0231" → "DROGASIL": what repeats from one purchase to the next. */
export function getRuleText(description: string): string {
  const text = normalizeText(description);
  const withoutNumbers = text.replace(/(\s+[\d/.:-]+)+$/, "");
  return withoutNumbers.length >= 3 ? withoutNumbers : text;
}

/** The longest matching text wins, because it is the most specific. */
export function findMatchingRule(
  rules: StatementRule[],
  description: string,
): StatementRule | undefined {
  const text = normalizeText(description);
  return rules
    .filter((rule) => text.includes(normalizeText(rule.text)))
    .sort((first, second) => second.text.length - first.text.length)[0];
}

export function findMatchingBill(
  fixedBills: FixedBill[],
  description: string,
): FixedBill | undefined {
  const text = normalizeText(description);
  return fixedBills.find(({ name, statementText, lastMonth }) => {
    if (lastMonth !== null) return false;
    const billText = normalizeText(statementText ?? name);
    return billText.length >= 3 && text.includes(billText);
  });
}

function getSkipReason(
  finances: Finances,
  entry: { date: string; description: string; amountInCents: number },
  key: string,
  isFixedBill: boolean,
): string | null {
  const text = normalizeText(entry.description);
  const month = getMonthOfDate(entry.date);
  const isAlreadyImported =
    finances.expenses.some(({ importKey }) => importKey === key) ||
    finances.fixedBills.some(({ payments }) =>
      payments.some(({ importKey }) => importKey === key),
    );
  if (isAlreadyImported) return "Já foi importado";
  const isPaidBill =
    isFixedBill &&
    findMatchingBill(finances.fixedBills, entry.description)?.payments.some(
      (payment) => payment.month === month,
    );
  if (isPaidBill) return "Conta já marcada como paga";
  const isInstallment = finances.installmentPlans.some(
    (plan) =>
      getInstallmentOfMonth(plan, month)?.amountInCents === entry.amountInCents,
  );
  if (isInstallment) return "Mesmo valor de uma das suas parcelas";
  const isTypedExpense = finances.expenses.some(
    ({ importKey, date, amountInCents }) =>
      importKey === null &&
      date === entry.date &&
      amountInCents === entry.amountInCents,
  );
  if (isTypedExpense) return "Parece um gasto que você já lançou";
  if (CARD_BILL_PAYMENT.test(text))
    return "Pagamento de fatura: marque se não for importar a fatura";
  if (SAVED_MONEY.test(text)) return "Parece dinheiro guardado, não gasto";
  return null;
}

/** Money coming in is left out. */
export function buildStatementLines(
  finances: Finances,
  entries: StatementEntry[],
  kind: StatementKind,
): StatementLine[] {
  const repetitionsByKey = new Map<string, number>();
  return entries.flatMap(({ date, description, signedAmountInCents }) => {
    const amountInCents =
      kind === "account" ? -signedAmountInCents : signedAmountInCents;
    if (amountInCents <= 0) return [];
    // Two equal purchases on the same day are different entries.
    const baseKey = `${date}|${amountInCents}|${normalizeText(description)}`;
    const repetition = repetitionsByKey.get(baseKey) ?? 0;
    repetitionsByKey.set(baseKey, repetition + 1);
    const key = `${baseKey}|${repetition}`;

    const rule = findMatchingRule(finances.statementRules, description);
    const text = normalizeText(description);
    const knownCategoryId =
      KNOWN_PLACES.find(([pattern]) => pattern.test(text))?.[1] ?? null;
    const isFixedBill = rule?.isFixedBill ?? false;
    const skipReason = getSkipReason(
      finances,
      { date, description, amountInCents },
      key,
      isFixedBill,
    );
    return [
      {
        key,
        date,
        description,
        amountInCents,
        categoryId: rule?.categoryId ?? knownCategoryId,
        isFixedBill,
        ruleText: getRuleText(description),
        ruleId: rule?.id ?? null,
        shouldRemember: false,
        isSelected: skipReason === null,
        skipReason,
      },
    ];
  });
}

const MAX_DESCRIPTION_LENGTH = 80;

/** Adds the selected lines, marks bills as paid and saves the new rules. */
export function addStatementLines(
  finances: Finances,
  lines: StatementLine[],
  /** Always the same id for the same item. */
  getItemId: (itemKey: string) => string,
): Finances {
  const expenses: Expense[] = [...finances.expenses];
  let fixedBills = finances.fixedBills;
  let statementRules = finances.statementRules;
  // Checked again here because the data may have changed during the review.
  const importedKeys = new Set(
    [...expenses, ...fixedBills.flatMap(({ payments }) => payments)].map(
      ({ importKey }) => importKey,
    ),
  );

  for (const line of lines) {
    if (!line.isSelected || importedKeys.has(line.key)) continue;
    const categoryId = line.categoryId ?? "other";
    const month = getMonthOfDate(line.date);

    const existingRule = line.shouldRemember
      ? statementRules.find(({ text }) => normalizeText(text) === line.ruleText)
      : statementRules.find(({ id }) => id === line.ruleId);
    if (existingRule)
      statementRules = statementRules.map((rule) =>
        rule === existingRule
          ? {
              ...rule,
              ...(line.shouldRemember && {
                categoryId,
                isFixedBill: line.isFixedBill,
              }),
              timesUsed: rule.timesUsed + 1,
            }
          : rule,
      );
    else if (line.shouldRemember)
      statementRules = [
        ...statementRules,
        {
          id: getItemId(`rule|${line.key}`),
          text: line.ruleText,
          categoryId,
          isFixedBill: line.isFixedBill,
          timesUsed: 1,
        },
      ];

    const bill = line.isFixedBill
      ? findMatchingBill(fixedBills, line.description)
      : undefined;
    const isBillAlreadyPaid = bill?.payments.some(
      (payment) => payment.month === month,
    );
    if (line.isFixedBill && !isBillAlreadyPaid) {
      const payment = {
        month,
        amountInCents: line.amountInCents,
        importKey: line.key,
      };
      fixedBills = bill
        ? fixedBills.map((other) =>
            other === bill
              ? {
                  ...bill,
                  firstMonth: month < bill.firstMonth ? month : bill.firstMonth,
                  payments: [...bill.payments, payment],
                }
              : other,
          )
        : [
            ...fixedBills,
            {
              id: getItemId(`bill|${line.key}`),
              name: capitalize(line.ruleText.toLowerCase()),
              amountInCents: line.amountInCents,
              dueDay: Number(line.date.slice(8, 10)),
              categoryId,
              firstMonth: month,
              lastMonth: null,
              payments: [payment],
              statementText: line.ruleText,
            },
          ];
    } else
      expenses.push({
        id: getItemId(`expense|${line.key}`),
        date: line.date,
        description: line.description.slice(0, MAX_DESCRIPTION_LENGTH),
        amountInCents: line.amountInCents,
        categoryId,
        importKey: line.key,
      });
  }
  return { ...finances, expenses, fixedBills, statementRules };
}
