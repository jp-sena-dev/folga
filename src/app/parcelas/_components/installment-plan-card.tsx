"use client";

import { Progress } from "radix-ui";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ErrorMessage } from "@/components/feedback-messages";
import { Meter } from "@/components/meter";
import { StatusBadge, type StatusBadgeTone } from "@/components/status-badge";
import { useChangeFinances } from "@/hooks/use-finances";
import { setPaidInstallmentCount } from "@/services/finances-service";
import type { InstallmentPlan } from "@/types/finances";
import { getMonthOfDate } from "@/utils/dates";
import {
  capitalize,
  formatCurrency,
  formatDayAndMonth,
  formatMonthName,
  formatShortMonthAndYear,
} from "@/utils/formatting";
import {
  getInstallmentAmountInCents,
  getNextInstallment,
  getRemainingInCents,
  isFinancing,
  type Installment,
} from "@/utils/installments";

function describeStatus(
  plan: InstallmentPlan,
  nextInstallment: Installment | null,
  todayDate: string,
): { tone: StatusBadgeTone; label: string } {
  if (!nextInstallment) return { tone: "positive", label: "Quitada" };
  const { dueDate, month } = nextInstallment;
  const currentMonth = getMonthOfDate(todayDate);
  if (dueDate < todayDate)
    return {
      tone: "negative",
      label: `Venceu em ${formatDayAndMonth(dueDate)}`,
    };
  if (month === currentMonth)
    return {
      tone: "warning",
      label:
        dueDate === todayDate
          ? "Vence hoje"
          : `Vence dia ${Number(dueDate.slice(8))}`,
    };
  if (plan.firstMonth > currentMonth && plan.paidCount === 0)
    return {
      tone: "neutral",
      label: `Começa em ${formatShortMonthAndYear(plan.firstMonth)}`,
    };
  return {
    tone: "positive",
    label: `${capitalize(formatMonthName(currentMonth))} em dia`,
  };
}

export function InstallmentPlanCard({
  plan,
  todayDate,
  onEdit,
}: {
  plan: InstallmentPlan;
  todayDate: string;
  onEdit: () => void;
}) {
  const setPaidCount = useChangeFinances(setPaidInstallmentCount);
  const { id, name, installmentCount, paidCount } = plan;
  const nextInstallment = getNextInstallment(plan);
  const status = describeStatus(plan, nextInstallment, todayDate);
  const changePaidCount = (newPaidCount: number) =>
    setPaidCount.mutate({ planId: id, paidCount: newPaidCount });

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-bold break-words">{name}</h2>
          <p className="text-sm text-muted">
            {isFinancing(plan) && "Financiamento, "}
            {installmentCount}x de{" "}
            {formatCurrency(getInstallmentAmountInCents(plan, 0))}
          </p>
        </div>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>
      <div className="mt-3 flex flex-wrap justify-between gap-x-3 text-sm">
        <span>
          Falta <strong>{formatCurrency(getRemainingInCents(plan))}</strong>
        </span>
        <span className="text-muted">
          {paidCount} de {installmentCount} pagas
        </span>
      </div>
      {isFinancing(plan) ? (
        <Meter label="Parcelas pagas" ratio={paidCount / installmentCount} />
      ) : (
        <InstallmentSegments plan={plan} todayDate={todayDate} />
      )}
      {setPaidCount.isError && (
        <div className="mt-3">
          <ErrorMessage>Não deu para salvar. Tente de novo.</ErrorMessage>
        </div>
      )}
      {nextInstallment && (
        <Button
          variant="secondary"
          disabled={setPaidCount.isPending}
          className="mt-4 w-full"
          onClick={() => changePaidCount(paidCount + 1)}
        >
          Paguei {formatMonthName(nextInstallment.month)}
        </Button>
      )}
      <div className="mt-1 -mb-2 flex justify-between gap-3">
        <Button variant="text" onClick={onEdit} aria-label={`Editar ${name}`}>
          Editar
        </Button>
        {paidCount > 0 && (
          <Button
            variant="text"
            disabled={setPaidCount.isPending}
            onClick={() => changePaidCount(paidCount - 1)}
          >
            Desmarcar última
          </Button>
        )}
      </div>
    </Card>
  );
}

/** One segment per installment: paid, late or still to come. */
function InstallmentSegments({
  plan,
  todayDate,
}: {
  plan: InstallmentPlan;
  todayDate: string;
}) {
  const nextInstallment = getNextInstallment(plan);
  const lateIndex =
    nextInstallment && nextInstallment.dueDate < todayDate
      ? nextInstallment.index
      : -1;
  const getSegmentClassName = (index: number) => {
    if (index < plan.paidCount) return "bg-brand";
    return index === lateIndex ? "bg-danger-fill" : "bg-chart-open";
  };
  return (
    <Progress.Root
      value={plan.paidCount}
      max={plan.installmentCount}
      aria-label="Parcelas pagas"
      getValueLabel={(value, max) => `${value} de ${max} parcelas pagas`}
      className="mt-2 flex h-2.5 gap-[3px]"
    >
      {Array.from({ length: plan.installmentCount }, (_, index) => (
        <span
          key={index}
          className={`flex-1 rounded-[3px] ${getSegmentClassName(index)}`}
        />
      ))}
    </Progress.Root>
  );
}
