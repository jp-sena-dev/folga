"use client";

import { ToggleGroup } from "radix-ui";
import { useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { MoneyRow } from "@/components/money-row";
import type { Finances } from "@/types/finances";
import {
  countDaysInMonth,
  getDueDate,
  getFirstWeekday,
  getMonthOfDate,
} from "@/utils/dates";
import {
  formatCurrency,
  formatDayAndMonth,
  formatMonthName,
  sumAmounts,
} from "@/utils/formatting";
import {
  listPaymentsOfMonth,
  type ScheduledPayment,
} from "@/utils/upcoming-payments";
import { EmptyCard } from "./empty-card";
import { PanelCard } from "@/components/panel-card";

const WEEKDAY_INITIALS = ["D", "S", "T", "Q", "Q", "S", "S"];

const countPayments = (count: number) =>
  count === 1 ? "1 conta" : `${count} contas`;

function describePayment({ isPaid, dueDate }: ScheduledPayment, today: string) {
  if (isPaid) return "Paga";
  return dueDate < today ? "Atrasada" : "A pagar";
}

/** A calendar of the month; tapping a day lists what is due on it. */
export function DueDatesPanel({
  finances,
  todayDate,
}: {
  finances: Finances;
  todayDate: string;
}) {
  const [chosenDate, setChosenDate] = useState<string | null>(null);
  const month = getMonthOfDate(todayDate);
  const payments = listPaymentsOfMonth(finances, month);
  if (payments.length === 0)
    return (
      <EmptyCard
        title="Quando cada conta vence"
        description={`Nenhuma conta em ${formatMonthName(month)}. Contas fixas e parcelas aparecem aqui no dia em que vencem.`}
        link={{ href: "/gastos", label: "Cadastrar conta fixa" }}
      />
    );
  const unpaidPayments = payments.filter(({ isPaid }) => !isPaid);
  const listDuePayments = (date: string) =>
    payments.filter(({ dueDate }) => dueDate === date);
  const selectedDate =
    chosenDate && listDuePayments(chosenDate).length > 0
      ? chosenDate
      : (unpaidPayments[0] ?? payments[payments.length - 1]).dueDate;

  return (
    <PanelCard
      title="Quando cada conta vence"
      description={
        unpaidPayments.length > 0
          ? `Em ${formatMonthName(month)} ainda ${unpaidPayments.length === 1 ? "falta" : "faltam"} ${countPayments(unpaidPayments.length)}: ${formatCurrency(sumAmounts(unpaidPayments))}.`
          : `Tudo pago em ${formatMonthName(month)}.`
      }
    >
      <div
        aria-hidden
        className="mt-3 grid grid-cols-7 text-center text-xs text-muted"
      >
        {WEEKDAY_INITIALS.map((initial, index) => (
          <span key={index}>{initial}</span>
        ))}
      </div>
      <ToggleGroup.Root
        type="single"
        aria-label="Escolher o dia"
        value={selectedDate}
        onValueChange={(date) => date && setChosenDate(date)}
        className="mt-1 grid grid-cols-7"
      >
        {Array.from({ length: countDaysInMonth(month) }, (_, index) => {
          const date = getDueDate(month, index + 1);
          return (
            <CalendarDay
              key={date}
              date={date}
              payments={listDuePayments(date)}
              isToday={date === todayDate}
              firstColumn={index === 0 ? getFirstWeekday(month) + 1 : undefined}
            />
          );
        })}
      </ToggleGroup.Root>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-full bg-chart-bills" />A
          pagar
        </li>
        <li className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="size-2 rounded-full border-2 border-chart-bills"
          />
          Paga
        </li>
      </ul>
      <section aria-live="polite" className="mt-3 border-t border-line pt-3">
        <h3 className="text-sm font-bold">
          Dia {formatDayAndMonth(selectedDate)}
          {selectedDate === todayDate && ", hoje"}
        </h3>
        <ul className="divide-y divide-line">
          {listDuePayments(selectedDate).map((payment) => (
            <li key={payment.id}>
              <MoneyRow
                icon={<CategoryIcon categoryId={payment.categoryId} />}
                title={payment.name}
                detail={describePayment(payment, todayDate)}
                isLate={!payment.isPaid && payment.dueDate < todayDate}
                amountInCents={payment.amountInCents}
              />
            </li>
          ))}
        </ul>
      </section>
    </PanelCard>
  );
}

const MOST_DOTS = 3;

function CalendarDay({
  date,
  payments,
  isToday,
  firstColumn,
}: {
  date: string;
  payments: ScheduledPayment[];
  isToday: boolean;
  /** Only for the first day, which decides where the month starts. */
  firstColumn?: number;
}) {
  const day = Number(date.slice(8));
  return (
    <ToggleGroup.Item
      value={date}
      disabled={payments.length === 0}
      aria-label={`Dia ${day}${isToday ? ", hoje" : ""}: ${payments.length === 0 ? "nenhuma conta" : countPayments(payments.length)}`}
      style={{ gridColumnStart: firstColumn }}
      className="flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-xl text-sm font-semibold data-[state=on]:bg-soft data-[state=on]:outline-2 data-[state=on]:-outline-offset-2 data-[state=on]:outline-ink disabled:cursor-default disabled:font-normal disabled:text-muted"
    >
      <span
        className={
          isToday ? "rounded-full bg-ink px-1.5 font-bold text-surface" : ""
        }
      >
        {day}
      </span>
      <span aria-hidden className="mt-0.5 flex h-2 gap-0.5">
        {payments.slice(0, MOST_DOTS).map(({ id, isPaid }) => (
          <span
            key={id}
            className={`size-2 rounded-full ${isPaid ? "border-2 border-chart-bills" : "bg-chart-bills"}`}
          />
        ))}
      </span>
    </ToggleGroup.Item>
  );
}
