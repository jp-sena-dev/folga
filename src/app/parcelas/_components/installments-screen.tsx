"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";
import { FinancesPage } from "@/components/finances-page";
import { PlusIcon } from "@/components/icons";
import { CalendarIllustration } from "@/components/illustrations";
import { InstallmentPlanSheet } from "@/components/installment-plan-sheet";
import { LargeAmount } from "@/components/large-amount";
import { PageTitle } from "@/components/page-title";
import type { InstallmentPlan } from "@/types/finances";
import { addMonths, getMonthOfDate, getTodayDate } from "@/utils/dates";
import {
  formatCurrency,
  formatMonthAndYear,
  formatMonthName,
  sumAmounts,
} from "@/utils/formatting";
import {
  getInstallmentAmountInCents,
  getInstallmentOfMonth,
  getLastMonth,
  getRemainingInCents,
} from "@/utils/installments";
import { InstallmentPlanCard } from "./installment-plan-card";

const PLANS_IN_MONEY_BACK = 3;

export function InstallmentsScreen() {
  return (
    <FinancesPage activeTab="installments">
      {({ installmentPlans }) => <Installments plans={installmentPlans} />}
    </FinancesPage>
  );
}

function Installments({ plans }: { plans: InstallmentPlan[] }) {
  const [openSheet, setOpenSheet] = useState<{ plan?: InstallmentPlan } | null>(
    null,
  );
  const todayDate = getTodayDate();
  const activePlans = plans
    .filter((plan) => getRemainingInCents(plan) > 0)
    .sort((first, second) =>
      getLastMonth(first).localeCompare(getLastMonth(second)),
    );
  const settledPlans = plans.filter((plan) => getRemainingInCents(plan) === 0);
  const addButton = (
    <Button
      variant={plans.length > 0 ? "secondary" : "accent"}
      className="w-full"
      onClick={() => setOpenSheet({})}
    >
      <PlusIcon />
      Compra parcelada
    </Button>
  );

  return (
    <>
      <PageTitle description="O que você comprou parcelado ou financiou, e quanto falta de cada um.">
        Parcelas
      </PageTitle>
      {plans.length === 0 ? (
        <EmptyState
          illustration={<CalendarIllustration />}
          title="Nenhuma parcela"
          description="Cadastre compras parceladas e financiamentos para ver quanto falta e quando acabam."
        >
          {addButton}
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {activePlans.length > 0 ? (
            <TotalCard
              plans={activePlans}
              currentMonth={getMonthOfDate(todayDate)}
            />
          ) : (
            <Card>
              <EmptyState
                isCompact
                title="Tudo quitado"
                description="Nenhuma parcela em aberto. Esse dinheiro já está livre no mês."
              />
            </Card>
          )}
          <PlanList
            title="Suas compras parceladas"
            plans={activePlans}
            todayDate={todayDate}
            onEdit={(plan) => setOpenSheet({ plan })}
          />
          {addButton}
          {activePlans.length > 0 && <MoneyBackCard plans={activePlans} />}
          <PlanList
            title="Já quitadas"
            plans={settledPlans}
            todayDate={todayDate}
            onEdit={(plan) => setOpenSheet({ plan })}
          />
        </div>
      )}
      {openSheet && (
        <InstallmentPlanSheet
          existingPlan={openSheet.plan}
          onClose={() => setOpenSheet(null)}
        />
      )}
    </>
  );
}

function PlanList({
  title,
  plans,
  todayDate,
  onEdit,
}: {
  title: string;
  plans: InstallmentPlan[];
  todayDate: string;
  onEdit: (plan: InstallmentPlan) => void;
}) {
  if (plans.length === 0) return null;
  return (
    <section className="pt-3">
      <h2 className="flex items-baseline justify-between gap-3 text-xl font-extrabold tracking-tight">
        {title}
        <span className="shrink-0 text-sm font-normal tracking-normal text-muted">
          {plans.length} {plans.length === 1 ? "compra" : "compras"}
        </span>
      </h2>
      <ul className="mt-3 space-y-4">
        {plans.map((plan) => (
          <li key={plan.id}>
            <InstallmentPlanCard
              plan={plan}
              todayDate={todayDate}
              onEdit={() => onEdit(plan)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TotalCard({
  plans,
  currentMonth,
}: {
  plans: InstallmentPlan[];
  currentMonth: string;
}) {
  const remainingInCents = plans.reduce(
    (sum, plan) => sum + getRemainingInCents(plan),
    0,
  );
  const monthInstallments = plans
    .map((plan) => getInstallmentOfMonth(plan, currentMonth))
    .filter((installment) => installment !== null);
  const count = monthInstallments.length;
  return (
    <Card>
      <h2 className="text-muted">Falta pagar, somando tudo</h2>
      <LargeAmount amountInCents={remainingInCents} maxSizeInRem={2.5} />
      <p className="mt-3 border-t border-line pt-3 text-sm text-muted">
        Em {formatMonthName(currentMonth)}:{" "}
        <strong className="text-ink">
          {formatCurrency(sumAmounts(monthInstallments))}
        </strong>{" "}
        em {count} {count === 1 ? "parcela" : "parcelas"}
      </p>
    </Card>
  );
}

/** When each plan ends and how much the month gets back. */
function MoneyBackCard({ plans }: { plans: InstallmentPlan[] }) {
  return (
    <Card tone="soft">
      <h2 className="font-bold">Quando o dinheiro volta</h2>
      <ul className="mt-1 space-y-1 text-muted">
        {plans.slice(0, PLANS_IN_MONEY_BACK).map((plan) => (
          <li key={plan.id} className="break-words">
            {plan.name} acaba em {formatMonthAndYear(getLastMonth(plan))}. A
            partir de {formatMonthName(addMonths(getLastMonth(plan), 1))}, são{" "}
            <strong className="text-ink">
              {formatCurrency(getInstallmentAmountInCents(plan, 0))}
            </strong>{" "}
            a mais por mês.
          </li>
        ))}
      </ul>
    </Card>
  );
}
