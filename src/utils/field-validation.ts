// Each check returns the message to show, or undefined when the value is fine.
import { isValidDate } from "./dates";
import { parseCurrencyToCents } from "./formatting";

export const checkName = (name: string) =>
  name.trim() ? undefined : "Dê um nome.";

export const checkAmount = (text: string) =>
  (parseCurrencyToCents(text) ?? 0) > 0
    ? undefined
    : "Digite um valor, como 1.500,00.";

/** For amounts that may be left empty, meaning zero. */
export const checkOptionalAmount = (text: string) =>
  text.trim() === "" || parseCurrencyToCents(text) !== null
    ? undefined
    : "Digite um valor, como 1.500,00.";

export function checkWholeNumber(
  text: string,
  minimum: number,
  maximum: number,
): string | undefined {
  const isValid =
    /^\d+$/.test(text.trim()) &&
    Number(text) >= minimum &&
    Number(text) <= maximum;
  return isValid ? undefined : `Use um número de ${minimum} a ${maximum}.`;
}

export const checkDate = (date: string) =>
  isValidDate(date) ? undefined : "Escolha a data.";
