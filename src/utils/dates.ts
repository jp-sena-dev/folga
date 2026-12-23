const padToTwoDigits = (value: number) => String(value).padStart(2, "0");

/** Today in the device's time zone, "YYYY-MM-DD". */
export function getTodayDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padToTwoDigits(now.getMonth() + 1)}-${padToTwoDigits(now.getDate())}`;
}

export const getMonthOfDate = (date: string) => date.slice(0, 7);

export const getYearOfMonth = (month: string) => Number(month.slice(0, 4));

const toAbsoluteMonth = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  return year * 12 + (monthNumber - 1);
};

export function addMonths(month: string, monthsToAdd: number): string {
  const absoluteMonth = toAbsoluteMonth(month) + monthsToAdd;
  return `${Math.floor(absoluteMonth / 12)}-${padToTwoDigits((absoluteMonth % 12) + 1)}`;
}

/** ("2026-10", "2026-12") → 2; negative when the second month comes first. */
export const countMonthsBetween = (fromMonth: string, toMonth: string) =>
  toAbsoluteMonth(toMonth) - toAbsoluteMonth(fromMonth);

/** The given month and the ones after it. */
export const listMonths = (firstMonth: string, count: number) =>
  Array.from({ length: count }, (_, index) => addMonths(firstMonth, index));

export function countDaysInMonth(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber, 0).getDate();
}

/** A due day past the end of a short month falls on that month's last day. */
export const getDueDate = (month: string, dueDay: number) =>
  `${month}-${padToTwoDigits(Math.min(dueDay, countDaysInMonth(month)))}`;

export function addDays(date: string, daysToAdd: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const result = new Date(year, month - 1, day + daysToAdd);
  return `${result.getFullYear()}-${padToTwoDigits(result.getMonth() + 1)}-${padToTwoDigits(result.getDate())}`;
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [year, month, day] = date.split("-").map(Number);
  return (
    year >= 1990 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= countDaysInMonth(date.slice(0, 7))
  );
}

/** 0 for Sunday; how many empty days a calendar shows before the first. */
export function getFirstWeekday(month: string): number {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1).getDay();
}
