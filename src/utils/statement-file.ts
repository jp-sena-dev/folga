// Reads bank statement files (CSV and OFX) into a list of entries.
import { isValidDate } from "./dates";

export type StatementEntry = {
  date: string;
  description: string;
  /** With the sign found in the file. */
  signedAmountInCents: number;
};

/** Money going out is negative in account statements, positive in card bills. */
export type StatementKind = "account" | "card";

export type StatementFile = {
  entries: StatementEntry[];
  /** Best guess; the person can switch it. */
  kind: StatementKind;
};

/** Older bank files are not in UTF-8. */
export function decodeStatement(bytes: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** Throws nothing: a file that cannot be understood has no entries. */
export function parseStatement(content: string): StatementFile {
  const isOfx = /<OFX>|<STMTTRN>/i.test(content);
  const entries = isOfx ? parseOfx(content) : parseCsv(content);
  // OFX always uses negative amounts for money going out.
  if (isOfx) return { entries, kind: "account" };
  const negativeCount = entries.filter(
    ({ signedAmountInCents }) => signedAmountInCents < 0,
  ).length;
  return {
    entries,
    kind: negativeCount * 2 >= entries.length ? "account" : "card",
  };
}

/** "-1.234,56", "1234.56", "R$ 45,90 D", "(12,00)" → cents, or null. */
export function parseSignedAmount(text: string): number | null {
  const compactText = text.replace(/R\$|\s|"/gi, "");
  const isNegative = /^[-−(]|[-−D]$/i.test(compactText);
  const unsignedText = compactText.replace(/^[-−+(]+|[-−+)DC]+$/gi, "");
  if (!/^\d[\d.,]*$/.test(unsignedText)) return null;
  // Only a separator followed by one or two final digits marks the cents.
  const match = /^(.*?)(?:[.,](\d{1,2}))?$/.exec(unsignedText);
  if (!match) return null;
  const wholeDigits = match[1].replace(/[.,]/g, "");
  const cents =
    Number(wholeDigits) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  if (!Number.isSafeInteger(cents)) return null;
  return isNegative ? -cents : cents;
}

/** "18/12/2026", "18/12/26", "2026-12-18" (time ignored) → "2026-12-18" */
function parseDate(text: string): string | null {
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(text.trim());
  const brazilianMatch =
    /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?!\d)/.exec(text.trim());
  let date: string | null = null;
  if (isoMatch) date = isoMatch.slice(1, 4).join("-");
  else if (brazilianMatch) {
    const [, day, month, year] = brazilianMatch;
    date = `${year.padStart(4, "20")}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  return date && isValidDate(date) ? date : null;
}

const cleanDescription = (text: string) => text.replace(/\s+/g, " ").trim();

function parseOfx(content: string): StatementEntry[] {
  // Closing tags are optional in OFX, so each value ends at the next tag.
  const readField = (block: string, name: string) =>
    new RegExp(`<${name}>([^<\\r\\n]*)`, "i")
      .exec(block)?.[1]
      .replace(/&amp;/g, "&")
      .trim() ?? "";
  return content
    .split(/<STMTTRN>/i)
    .slice(1)
    .flatMap((block) => {
      const transaction = block.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0];
      const digits = readField(transaction, "DTPOSTED");
      const date = parseDate(
        `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`,
      );
      const amount = parseSignedAmount(readField(transaction, "TRNAMT"));
      const description = cleanDescription(
        readField(transaction, "MEMO") || readField(transaction, "NAME"),
      );
      return date && amount
        ? [{ date, description, signedAmountInCents: amount }]
        : [];
    });
}

function splitCsv(content: string, delimiter: string): string[][] {
  const rows: string[][] = [[]];
  let cell = "";
  let isQuoted = false;
  for (let index = 0; index < content.length; index++) {
    const character = content[index];
    if (isQuoted) {
      if (character !== '"') cell += character;
      else if (content[index + 1] === '"') {
        cell += '"';
        index++;
      } else isQuoted = false;
    } else if (character === '"') isQuoted = true;
    else if (character === delimiter || character === "\n") {
      rows[rows.length - 1].push(cell.trim());
      cell = "";
      if (character === "\n") rows.push([]);
    } else if (character !== "\r") cell += character;
  }
  rows[rows.length - 1].push(cell.trim());
  return rows;
}

const normalizeHeader = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f\ufeff]/g, "")
    .toLowerCase();

type Columns = {
  date: number;
  descriptions: number[];
  amount: number;
  debit: number;
  credit: number;
};

function findColumns(row: string[]): Columns | null {
  const headers = row.map(normalizeHeader);
  const findIndex = (pattern: RegExp) =>
    headers.findIndex((header) => pattern.test(header));
  const date = findIndex(/^(data|date|dt)\b/);
  const amount = findIndex(/^(valor|amount|quantia|value)/);
  const debit = findIndex(/^(debito|saida)/);
  const credit = findIndex(/^(credito|entrada)/);
  if (date < 0 || (amount < 0 && debit < 0)) return null;
  const descriptions = headers.flatMap((header, index) =>
    index !== date &&
    index !== amount &&
    /^(descri|historico|title|titulo|lancamento|estabelecimento|memo|detalhe|description)/.test(
      header,
    )
      ? [index]
      : [],
  );
  return { date, descriptions, amount, debit, credit };
}

/** For files without a header: a date, a text and the first amount after it. */
function guessColumns(row: string[]): Columns | null {
  const date = row.findIndex((cell) => parseDate(cell));
  if (date < 0) return null;
  const amount = row.findIndex(
    (cell, index) =>
      index !== date && /[.,]\d{2}\D*$/.test(cell) && parseSignedAmount(cell),
  );
  const description = row.findIndex(
    (cell, index) =>
      index !== date && index !== amount && /[a-z]{2}/i.test(cell),
  );
  return amount < 0 || description < 0
    ? null
    : { date, descriptions: [description], amount, debit: -1, credit: -1 };
}

function parseCsv(content: string): StatementEntry[] {
  const delimiters = [";", ",", "\t"];
  const results = delimiters.map((delimiter) => {
    const rows = splitCsv(content, delimiter);
    const headerIndex = rows.findIndex((row) => findColumns(row));
    const columns =
      headerIndex >= 0
        ? findColumns(rows[headerIndex])
        : rows.map(guessColumns).find((guess) => guess !== null);
    return columns
      ? rows.slice(headerIndex + 1).flatMap((row) => parseCsvRow(row, columns))
      : [];
  });
  return results.reduce((best, entries) =>
    entries.length > best.length ? entries : best,
  );
}

function parseCsvRow(row: string[], columns: Columns): StatementEntry[] {
  const date = parseDate(row[columns.date] ?? "");
  if (!date) return [];
  let amount =
    columns.amount >= 0 ? parseSignedAmount(row[columns.amount] ?? "") : null;
  if (!amount && columns.debit >= 0) {
    const debit = parseSignedAmount(row[columns.debit] ?? "");
    const credit = parseSignedAmount(row[columns.credit] ?? "");
    amount = debit ? -Math.abs(debit) : credit && Math.abs(credit);
  }
  const description = cleanDescription(
    [...new Set(columns.descriptions.map((index) => row[index] ?? ""))].join(
      " ",
    ),
  );
  // Balance lines are not transactions.
  if (!amount || /^saldo\b/i.test(description)) return [];
  return [
    {
      date,
      description: description || "Sem descrição",
      signedAmountInCents: amount,
    },
  ];
}
