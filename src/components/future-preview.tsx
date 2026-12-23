"use client";

import { Accordion } from "radix-ui";
import type { ReactNode } from "react";
import type { InstallmentPlan } from "@/types/finances";
import { getYearOfMonth } from "@/utils/dates";
import {
  formatCurrency,
  formatMonthAndYear,
  formatMonthName,
  sumAmounts,
} from "@/utils/formatting";
import {
  getInstallmentOfMonth,
  getLastMonth,
  getRemainingInCents,
} from "@/utils/installments";
import { getOutgoingInCents } from "@/utils/month-forecast";
import {
  listInstallmentsOfMonth,
  type MonthlyBudget,
} from "@/utils/monthly-budget";
import { getPurchaseInCents } from "@/utils/purchase-simulation";
import { ForwardIcon } from "./icons";
import { PanelCard } from "./panel-card";

const series = {
  bills: { label: "Contas fixas", className: "bg-chart-bills" },
  installments: { label: "Parcelas", className: "bg-chart-installments" },
  everyday: { label: "Dia a dia", className: "bg-chart-everyday" },
  purchase: { label: "Essa compra", className: "bg-ink" },
  leftover: { label: "Sobra", className: "bg-brand" },
};

const monthGridClassName = "col-span-full grid grid-cols-subgrid";

type PreviewContext = {
  plans: InstallmentPlan[];
  currentMonth: string;
  /** Not bought yet: shows how each month would be with it. */
  purchase?: InstallmentPlan;
};

/** What the income of each month turns into; opening one shows every amount. */
export function FuturePreview({
  title,
  description,
  budgets,
  children,
  ...context
}: PreviewContext & {
  title: string;
  description: ReactNode;
  /** Without the purchase. */
  budgets: MonthlyBudget[];
  /** Goes below the months. */
  children?: ReactNode;
}) {
  const { purchase } = context;
  const scaleInCents = Math.max(
    1,
    ...budgets.map((budget) =>
      Math.max(
        budget.incomeInCents,
        getOutgoingInCents(budget) +
          getMonthPurchaseInCents(purchase, budget.month),
      ),
    ),
  );
  const shownSeries = Object.values(series).filter(
    (item) => purchase || item !== series.purchase,
  );
  return (
    <PanelCard title={title} description={description}>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {shownSeries.map(({ label, className }) => (
          <li key={label} className="flex items-center gap-1.5">
            <Swatch className={className} />
            {label}
          </li>
        ))}
      </ul>
      {/* One grid for all months, so every bar has the same scale. */}
      <Accordion.Root
        type="single"
        collapsible
        className="mt-2 grid grid-cols-[2.25rem_minmax(0,1fr)_auto_0.875rem] gap-x-2"
      >
        {budgets.map((budget, index) => (
          <PreviewMonth
            key={budget.month}
            budget={budget}
            scaleInCents={scaleInCents}
            startsYear={
              index === 0 ||
              getYearOfMonth(budget.month) !==
                getYearOfMonth(budgets[index - 1].month)
            }
            {...context}
          />
        ))}
      </Accordion.Root>
      {children}
    </PanelCard>
  );
}

const Swatch = ({ className }: { className: string }) => (
  <span
    aria-hidden
    className={`inline-block size-2.5 shrink-0 rounded-[3px] ${className}`}
  />
);

const getMonthPurchaseInCents = (
  purchase: InstallmentPlan | undefined,
  month: string,
) => (purchase ? getPurchaseInCents(purchase, month) : 0);

function listEvents(
  { plans, currentMonth, purchase }: PreviewContext,
  month: string,
): string[] {
  const openPlans = plans.filter((plan) => getRemainingInCents(plan) > 0);
  const events = [
    ...openPlans
      .filter((plan) => plan.firstMonth === month && month > currentMonth)
      .map(({ name }) => `Começa ${name}`),
    ...openPlans
      .filter((plan) => getLastMonth(plan) === month)
      .map(({ name }) => `Última de ${name}`),
  ];
  return purchase &&
    purchase.installmentCount > 1 &&
    getLastMonth(purchase) === month
    ? [...events, "Última dessa compra"]
    : events;
}

function PreviewMonth({
  budget,
  scaleInCents,
  startsYear,
  ...context
}: PreviewContext & {
  budget: MonthlyBudget;
  scaleInCents: number;
  startsYear: boolean;
}) {
  const { month, incomeInCents, installmentsInCents } = budget;
  const purchaseInCents = getMonthPurchaseInCents(context.purchase, month);
  const leftoverInCents = budget.leftoverInCents - purchaseInCents;
  const isShort = leftoverInCents < 0;
  const outcome = isShort ? "faltam" : "sobram";
  const events = listEvents(context, month);
  const toWidth = (amountInCents: number) =>
    `${(amountInCents / scaleInCents) * 100}%`;
  const segments = [
    { ...series.bills, amountInCents: budget.fixedBillsInCents },
    { ...series.installments, amountInCents: installmentsInCents },
    { ...series.everyday, amountInCents: budget.everydayInCents },
    { ...series.purchase, amountInCents: purchaseInCents },
    { ...series.leftover, amountInCents: Math.max(0, leftoverInCents) },
  ].filter(({ amountInCents }) => amountInCents > 0);
  let note =
    installmentsInCents > 0
      ? `${formatCurrency(installmentsInCents)} em parcelas`
      : "sem parcelas";
  if (context.purchase)
    note =
      purchaseInCents > 0
        ? `sem a compra: ${formatCurrency(budget.leftoverInCents)}`
        : "";

  return (
    <>
      {startsYear && (
        <p className="col-span-full mt-3 text-sm font-bold text-muted">
          {getYearOfMonth(month)}
        </p>
      )}
      <Accordion.Item
        value={month}
        className={`${monthGridClassName} border-b border-line last:border-b-0`}
      >
        <Accordion.Header asChild>
          <h3 className={monthGridClassName}>
            <Accordion.Trigger
              aria-label={[
                `${formatMonthAndYear(month)}: ${outcome} ${formatCurrency(Math.abs(leftoverInCents))}`,
                note,
              ]
                .filter(Boolean)
                .join(", ")}
              className={`${monthGridClassName} group min-h-14 cursor-pointer content-center items-center gap-y-1 py-2 text-left`}
            >
              <span className="row-span-2 text-sm leading-tight font-semibold">
                {formatMonthName(month).slice(0, 3)}
                {month === context.currentMonth && (
                  <span className="block text-xs font-normal text-muted">
                    agora
                  </span>
                )}
              </span>
              <span className="relative flex h-3.5 gap-[2px]">
                {segments.map(({ label, className, amountInCents }) => (
                  <span
                    key={label}
                    className={`rounded-[3px] ${className}`}
                    style={{ width: toWidth(amountInCents) }}
                  />
                ))}
                {isShort && incomeInCents > 0 && (
                  // Everything past this line is money the month does not have.
                  <span
                    className="absolute -inset-y-1 border-l-2 border-dashed border-ink"
                    style={{ left: toWidth(incomeInCents) }}
                  />
                )}
              </span>
              <strong
                className={`text-right text-sm ${isShort ? "text-danger" : ""}`}
              >
                {formatCurrency(Math.abs(leftoverInCents))}
              </strong>
              <ForwardIcon className="row-span-2 size-3.5 text-muted group-data-[state=open]:rotate-90" />
              <span className="col-span-2 col-start-2 flex justify-between gap-2 text-xs leading-tight text-muted">
                <span>{note}</span>
                <span>{outcome}</span>
              </span>
            </Accordion.Trigger>
          </h3>
        </Accordion.Header>
        {events.length > 0 && (
          <ul className="col-span-full mb-2 flex flex-wrap gap-1.5 pl-11">
            {events.map((event) => (
              <li
                key={event}
                className="rounded-full bg-pink px-2.5 py-0.5 text-[0.8125rem] font-semibold break-words text-pink-ink"
              >
                {event}
              </li>
            ))}
          </ul>
        )}
        <Accordion.Content className="col-span-full">
          <MonthDetails budget={budget} {...context} />
        </Accordion.Content>
      </Accordion.Item>
    </>
  );
}

const describeInstallment = (
  { name, installmentCount }: InstallmentPlan,
  index: number,
) =>
  installmentCount > 1 ? `${name} (${index + 1}/${installmentCount})` : name;

function MonthDetails({
  budget,
  plans,
  currentMonth,
  purchase,
}: PreviewContext & { budget: MonthlyBudget }) {
  const { month, incomeInCents, fixedBillsInCents, everydayInCents } = budget;
  const purchaseInstallment =
    purchase && getInstallmentOfMonth(purchase, month);
  const outgoing = [
    { ...series.bills, amountInCents: fixedBillsInCents },
    { ...series.everyday, amountInCents: everydayInCents },
    ...listInstallmentsOfMonth(plans, month, currentMonth).map(
      ({ plan, index, amountInCents }) => ({
        className: series.installments.className,
        label: describeInstallment(plan, index),
        amountInCents,
      }),
    ),
    ...(purchaseInstallment
      ? [
          {
            className: series.purchase.className,
            label: describeInstallment(purchase, purchaseInstallment.index),
            amountInCents: purchaseInstallment.amountInCents,
          },
        ]
      : []),
  ].filter(({ amountInCents }) => amountInCents > 0);
  const leftoverInCents = incomeInCents - sumAmounts(outgoing);
  const isShort = leftoverInCents < 0;
  return (
    <dl className="mb-3 space-y-1.5 rounded-xl bg-soft px-3.5 py-3 text-sm">
      <div className="flex justify-between gap-3">
        <dt>Entra</dt>
        <dd className="font-bold">{formatCurrency(incomeInCents)}</dd>
      </div>
      {outgoing.map(({ label, className, amountInCents }, index) => (
        <div key={index} className="flex items-center justify-between gap-3">
          <dt className="flex min-w-0 items-center gap-2 break-words">
            <Swatch className={className} />
            {label}
          </dt>
          <dd className="shrink-0">− {formatCurrency(amountInCents)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-3 border-t border-line pt-1.5 font-bold">
        <dt>{isShort ? "Falta" : "Sobra"}</dt>
        <dd className={isShort ? "text-danger" : ""}>
          {formatCurrency(Math.abs(leftoverInCents))}
        </dd>
      </div>
    </dl>
  );
}
