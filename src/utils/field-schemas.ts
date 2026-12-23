// What each kind of field accepts, with the message to show when it does not.
// Fields hold what was typed; the schemas also turn it into what is saved.
import { z } from "zod";
import { CATEGORIES } from "./categories";
import { isValidDate } from "./dates";
import { parseCurrencyToCents, parsePercentage } from "./formatting";

export const nameField = z.string().trim().min(1, "Dê um nome.");

export const optionalTextField = z.string().trim();

/** "1.500,00" → 150000; empty → 0 */
export const optionalAmountField = z
  .string()
  .transform((text) => parseCurrencyToCents(text) ?? 0);

export const amountField = optionalAmountField.refine(
  (amountInCents) => amountInCents > 0,
  "Digite o valor.",
);

/** "12,5" → 12.5 */
export const percentageField = z
  .string()
  .transform((text) => parsePercentage(text) ?? 0)
  .refine(
    (percentage) => percentage > 0 && percentage <= 100,
    "Digite uma porcentagem de até 100.",
  );

export const getWholeNumberMessage = (minimum: number, maximum: number) =>
  `Use um número de ${minimum} a ${maximum}.`;

export const createWholeNumberField = (minimum: number, maximum: number) =>
  z
    .string()
    .trim()
    .refine(
      (text) =>
        /^\d+$/.test(text) &&
        Number(text) >= minimum &&
        Number(text) <= maximum,
      getWholeNumberMessage(minimum, maximum),
    )
    .transform(Number);

export const dueDayField = createWholeNumberField(1, 31);

export const dateField = z.string().refine(isValidDate, "Escolha a data.");

export const categoryField = z.enum(CATEGORIES.map(({ id }) => id));
