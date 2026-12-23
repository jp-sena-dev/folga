"use client";

import { useState } from "react";
import { useChangeFinances } from "@/hooks/use-finances";
import {
  removeInstallmentPlan,
  saveInstallmentPlan,
} from "@/services/finances-service";
import type { InstallmentPlan } from "@/types/finances";
import { createId } from "@/utils/create-id";
import { addMonths, getMonthOfDate, getTodayDate } from "@/utils/dates";
import {
  checkAmount,
  checkName,
  checkWholeNumber,
} from "@/utils/field-validation";
import {
  capitalize,
  formatAmountForInput,
  formatCurrency,
  formatMonthName,
  formatShortMonthAndYear,
  parseCurrencyToCents,
} from "@/utils/formatting";
import {
  countInstallmentsBefore,
  getInstallmentAmountInCents,
} from "@/utils/installments";
import { EditSheet } from "./edit-sheet";
import { SelectField } from "./select-field";
import { AmountField, TextField } from "./text-field";

const LONGEST_PLAN = 480;
const SELECTABLE_MONTHS_AFTER_TODAY = 12;

/** From far enough back for a long financing already under way. */
function getFirstMonthOptions(currentMonth: string, selectedMonth: string) {
  const months = new Set([selectedMonth]);
  for (
    let offset = -LONGEST_PLAN;
    offset <= SELECTABLE_MONTHS_AFTER_TODAY;
    offset++
  )
    months.add(addMonths(currentMonth, offset));
  return [...months]
    .sort()
    .reverse()
    .map((month) => ({
      value: month,
      label: `${capitalize(formatMonthName(month).slice(0, 3))} de ${month.slice(0, 4)}`,
    }));
}

export function InstallmentPlanSheet({
  existingPlan,
  initialValues,
  onClose,
  onSaved = onClose,
}: {
  existingPlan?: InstallmentPlan;
  /** Fills in a new plan, e.g. from the simulator. */
  initialValues?: Pick<
    InstallmentPlan,
    "name" | "totalInCents" | "installmentCount" | "firstMonth"
  >;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const save = useChangeFinances(saveInstallmentPlan);
  const remove = useChangeFinances(removeInstallmentPlan);
  const currentMonth = getMonthOfDate(getTodayDate());
  const initialPlan = existingPlan ?? initialValues;
  const initialAmount = initialPlan
    ? getInstallmentAmountInCents(initialPlan, 0)
    : 0;

  const [name, setName] = useState(initialPlan?.name ?? "");
  const [amountText, setAmountText] = useState(
    formatAmountForInput(initialAmount),
  );
  const [countText, setCountText] = useState(
    String(initialPlan?.installmentCount ?? 12),
  );
  const [firstMonth, setFirstMonth] = useState(
    initialPlan?.firstMonth ?? currentMonth,
  );
  const [dueDay, setDueDay] = useState(String(existingPlan?.dueDay ?? 10));
  // null follows the first month: what came before this one counts as paid.
  const [typedPaidCount, setTypedPaidCount] = useState<string | null>(
    existingPlan ? String(existingPlan.paidCount) : null,
  );

  const installmentAmount = parseCurrencyToCents(amountText) ?? 0;
  const installmentCount = Number(countText);
  const countError = checkWholeNumber(countText, 1, LONGEST_PLAN);
  const paidCountText =
    typedPaidCount ??
    String(
      countError
        ? 0
        : countInstallmentsBefore(
            { firstMonth, installmentCount },
            currentMonth,
          ),
    );
  // Keeps the cents of totals that do not split evenly, like 100 in 3x.
  const totalInCents =
    initialPlan &&
    installmentAmount === initialAmount &&
    installmentCount === initialPlan.installmentCount
      ? initialPlan.totalInCents
      : installmentAmount * installmentCount;
  const amountError = checkAmount(amountText);

  return (
    <EditSheet
      title={existingPlan ? "Editar parcelas" : "Nova compra parcelada"}
      submitLabel="Salvar parcelas"
      errors={{
        name: checkName(name),
        amount: amountError,
        installmentCount: countError,
        dueDay: checkWholeNumber(dueDay, 1, 31),
        paidCount: checkWholeNumber(
          paidCountText,
          0,
          countError ? LONGEST_PLAN : installmentCount,
        ),
      }}
      saving={save}
      removal={
        existingPlan && {
          isPending: remove.isPending,
          isError: remove.isError,
          label: "Remover parcelas",
          description:
            "Remover esta compra? Ela some de todos os meses, inclusive dos passados.",
          onRemove: () =>
            remove.mutate(existingPlan.id, { onSuccess: onClose }),
        }
      }
      onSave={() =>
        save.mutate(
          {
            id: existingPlan?.id ?? createId(),
            name: name.trim(),
            totalInCents,
            installmentCount,
            firstMonth,
            dueDay: Number(dueDay),
            paidCount: Number(paidCountText),
          },
          { onSuccess: onSaved },
        )
      }
      onClose={onClose}
    >
      {(errors) => (
        <>
          <TextField
            name="name"
            label="O que é?"
            placeholder="Ex.: geladeira, financiamento do carro"
            maxLength={60}
            autoComplete="off"
            value={name}
            errorMessage={errors.name}
            onValueChange={setName}
          />
          <div className="grid grid-cols-2 gap-3">
            <AmountField
              name="amount"
              label="Valor da parcela"
              value={amountText}
              errorMessage={errors.amount}
              onValueChange={setAmountText}
            />
            <TextField
              name="installmentCount"
              label="Quantas vezes?"
              inputMode="numeric"
              value={countText}
              errorMessage={errors.installmentCount}
              onValueChange={setCountText}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Primeira parcela"
              value={firstMonth}
              options={getFirstMonthOptions(currentMonth, firstMonth)}
              onValueChange={setFirstMonth}
            />
            <TextField
              name="dueDay"
              label="Vence todo dia"
              inputMode="numeric"
              value={dueDay}
              errorMessage={errors.dueDay}
              onValueChange={setDueDay}
            />
          </div>
          <TextField
            name="paidCount"
            label="Quantas já pagou?"
            inputMode="numeric"
            value={paidCountText}
            errorMessage={errors.paidCount}
            onValueChange={setTypedPaidCount}
          />
          {!amountError && !countError && (
            <p className="rounded-[1.125rem] bg-brand-soft px-4.5 py-3.5">
              <strong className="block text-xl font-extrabold">
                {formatCurrency(totalInCents)} no total
              </strong>
              De {formatShortMonthAndYear(firstMonth)} a{" "}
              {formatShortMonthAndYear(
                addMonths(firstMonth, installmentCount - 1),
              )}
            </p>
          )}
        </>
      )}
    </EditSheet>
  );
}
