"use client";

import { Controller, useFormState, useWatch } from "react-hook-form";
import { z } from "zod";
import { useChangeFinances } from "@/hooks/use-finances";
import { useZodForm } from "@/hooks/use-zod-form";
import type { InstallmentPlan } from "@/types/finances";
import { createId } from "@/utils/create-id";
import { addMonths, getMonthOfDate, getTodayDate } from "@/utils/dates";
import {
  amountField,
  createWholeNumberField,
  dueDayField,
  getWholeNumberMessage,
  nameField,
} from "@/utils/field-schemas";
import {
  removeInstallmentPlan,
  saveInstallmentPlan,
} from "@/utils/finances-changes";
import {
  capitalize,
  formatAmountForInput,
  formatCurrency,
  formatMonthName,
  formatShortMonthAndYear,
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

const installmentCountField = createWholeNumberField(1, LONGEST_PLAN);

const installmentPlanSchema = z
  .object({
    name: nameField,
    amount: amountField,
    installmentCount: installmentCountField,
    firstMonth: z.string(),
    dueDay: dueDayField,
    paidCount: createWholeNumberField(0, LONGEST_PLAN),
  })
  .refine((plan) => plan.paidCount <= plan.installmentCount, {
    path: ["paidCount"],
    error: ({ input }) =>
      getWholeNumberMessage(
        0,
        (input as { installmentCount: number }).installmentCount,
      ),
    // Says so together with the other fields' errors, not only after them.
    when: ({ issues }) =>
      !issues.some(({ path }) =>
        ["installmentCount", "paidCount"].includes(String(path?.[0])),
      ),
  });

/** What came before the current month counts as paid. */
function suggestPaidCount(
  firstMonth: string,
  countText: string,
  currentMonth: string,
) {
  const { data: installmentCount } = installmentCountField.safeParse(countText);
  return String(
    installmentCount
      ? countInstallmentsBefore({ firstMonth, installmentCount }, currentMonth)
      : 0,
  );
}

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
  const changeFinances = useChangeFinances();
  const currentMonth = getMonthOfDate(getTodayDate());
  const initialPlan = existingPlan ?? initialValues;
  const initialAmount = initialPlan
    ? getInstallmentAmountInCents(initialPlan, 0)
    : 0;

  const initialCount = String(initialPlan?.installmentCount ?? 12);
  const initialFirstMonth = initialPlan?.firstMonth ?? currentMonth;

  const { control, handleSubmit, getValues, resetField } = useZodForm(
    installmentPlanSchema,
    {
      defaultValues: {
        name: initialPlan?.name ?? "",
        amount: formatAmountForInput(initialAmount),
        installmentCount: initialCount,
        firstMonth: initialFirstMonth,
        dueDay: String(existingPlan?.dueDay ?? 10),
        paidCount: existingPlan
          ? String(existingPlan.paidCount)
          : suggestPaidCount(initialFirstMonth, initialCount, currentMonth),
      },
    },
  );
  const { dirtyFields } = useFormState({ control, name: "paidCount" });
  const [amountText, countText, firstMonth] = useWatch({
    control,
    name: ["amount", "installmentCount", "firstMonth"],
  });
  const { data: amountInCents } = amountField.safeParse(amountText);
  const { data: installmentCount } = installmentCountField.safeParse(countText);

  /** Until the person answers how many were paid. */
  function updateSuggestedPaidCount() {
    if (existingPlan || dirtyFields.paidCount) return;
    const [newFirstMonth, newCountText] = getValues([
      "firstMonth",
      "installmentCount",
    ]);
    resetField("paidCount", {
      defaultValue: suggestPaidCount(newFirstMonth, newCountText, currentMonth),
    });
  }

  /** Keeps the cents of totals that do not split evenly, like 100 in 3x. */
  const getTotalInCents = (amount: number, count: number) =>
    initialPlan &&
    amount === initialAmount &&
    count === initialPlan.installmentCount
      ? initialPlan.totalInCents
      : amount * count;

  return (
    <EditSheet
      title={existingPlan ? "Editar parcelas" : "Nova compra parcelada"}
      submitLabel="Salvar parcelas"
      removal={
        existingPlan && {
          label: "Remover parcelas",
          description:
            "Remover esta compra? Ela some de todos os meses, inclusive dos passados.",
          onRemove: () => {
            changeFinances(removeInstallmentPlan(existingPlan.id));
            onClose();
          },
        }
      }
      onSubmit={handleSubmit(({ amount, ...plan }) => {
        changeFinances(
          saveInstallmentPlan({
            ...plan,
            id: existingPlan?.id ?? createId(),
            totalInCents: getTotalInCents(amount, plan.installmentCount),
          }),
        );
        onSaved();
      })}
      onClose={onClose}
    >
      <TextField
        control={control}
        name="name"
        label="O que é?"
        placeholder="Ex.: geladeira, financiamento do carro"
        maxLength={60}
        autoComplete="off"
      />
      <div className="grid grid-cols-2 gap-3">
        <AmountField control={control} name="amount" label="Valor da parcela" />
        <TextField
          control={control}
          name="installmentCount"
          dependentFields={["paidCount"]}
          onTextChange={updateSuggestedPaidCount}
          label="Quantas vezes?"
          inputMode="numeric"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Controller
          control={control}
          name="firstMonth"
          render={({ field }) => (
            <SelectField
              label="Primeira parcela"
              value={field.value}
              options={getFirstMonthOptions(currentMonth, field.value)}
              onValueChange={(month) => {
                field.onChange(month);
                updateSuggestedPaidCount();
              }}
            />
          )}
        />
        <TextField
          control={control}
          name="dueDay"
          label="Vence todo dia"
          inputMode="numeric"
        />
      </div>
      <TextField
        control={control}
        name="paidCount"
        label="Quantas já pagou?"
        inputMode="numeric"
      />
      {amountInCents && installmentCount && (
        <p className="rounded-[1.125rem] bg-brand-soft px-4.5 py-3.5">
          <strong className="block text-xl font-extrabold">
            {formatCurrency(getTotalInCents(amountInCents, installmentCount))}{" "}
            no total
          </strong>
          De {formatShortMonthAndYear(firstMonth)} a{" "}
          {formatShortMonthAndYear(addMonths(firstMonth, installmentCount - 1))}
        </p>
      )}
    </EditSheet>
  );
}
