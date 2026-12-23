const brazilianRealFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** 120833 → "R$ 1.208,33"; the cents always show: 0 → "R$ 0,00" */
export const formatCurrency = (amountInCents: number) =>
  brazilianRealFormatter.format(amountInCents / 100);

/** 150000 → "1.500,00", to fill in an amount field. */
export const formatAmountForInput = (amountInCents: number) =>
  amountInCents > 0
    ? (amountInCents / 100).toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      })
    : "";

const LONGEST_AMOUNT_IN_DIGITS = 11;

/**
 * Fills the cents first, like bank apps: "1" → "0,01", "123456" → "1.234,56".
 * Nobody has to type the separators.
 */
export const formatTypedAmount = (text: string) =>
  formatAmountForInput(
    Number(text.replace(/\D/g, "").slice(0, LONGEST_AMOUNT_IN_DIGITS)),
  );

/** Accepts "1500", "1.500", "1.500,00", "1500.50" and "R$ 1.500,00". */
export function parseCurrencyToCents(text: string): number | null {
  const compactText = text.replace(/R\$|\s/g, "");
  let decimalText: string;
  if (/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(compactText))
    decimalText = compactText.replace(/\./g, "").replace(",", ".");
  else if (/^\d+\.\d{1,2}$/.test(compactText)) decimalText = compactText;
  else return null;
  const [wholePart, fractionPart = ""] = decimalText.split(".");
  return Number(wholePart) * 100 + Number(fractionPart.padEnd(2, "0"));
}

/** Accepts "10", "12,5", "12.5" and "10%". */
export function parsePercentage(text: string): number | null {
  const compactText = text.replace(/[%\s]/g, "").replace(",", ".");
  return /^\d{1,3}(\.\d{1,2})?$/.test(compactText) ? Number(compactText) : null;
}

/** 12.5 → "12,5" */
export const formatDecimal = (value: number) => value.toLocaleString("pt-BR");

const MONTH_NAMES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** "2026-12" (or a full date) → "dezembro" */
export const formatMonthName = (month: string) =>
  MONTH_NAMES[Number(month.slice(5, 7)) - 1];

/** "2026-12" → "dezembro de 2026" */
export const formatMonthAndYear = (month: string) =>
  `${formatMonthName(month)} de ${month.slice(0, 4)}`;

/** "2026-12" → "dez/26" */
export const formatShortMonthAndYear = (month: string) =>
  `${formatMonthName(month).slice(0, 3)}/${month.slice(2, 4)}`;

/** "2026-12-10" → "10/12" */
export const formatDayAndMonth = (date: string) =>
  `${date.slice(8, 10)}/${date.slice(5, 7)}`;

export const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** 0.224 → "22%" */
export const formatPercentage = (ratio: number) =>
  `${Math.round(ratio * 100)}%`;

export const sumAmounts = (items: { amountInCents: number }[]) =>
  items.reduce((sum, { amountInCents }) => sum + amountInCents, 0);
