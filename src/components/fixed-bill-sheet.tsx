"use client";

import { Controller, useWatch, type Control } from "react-hook-form";
import { z } from "zod";
import { useChangeFinances } from "@/hooks/use-finances";
import { useZodForm } from "@/hooks/use-zod-form";
import type { FixedBill, Income } from "@/types/finances";
import { CATEGORY_OPTIONS, type CategoryId } from "@/utils/categories";
import { createId } from "@/utils/create-id";
import {
  amountField,
  categoryField,
  dueDayField,
  nameField,
  percentageField,
} from "@/utils/field-schemas";
import { removeFixedBill, saveFixedBill } from "@/utils/finances-changes";
import { getIncomeShareInCents } from "@/utils/fixed-bills";
import {
  formatAmountForInput,
  formatCurrency,
  formatDecimal,
  sumAmounts,
} from "@/utils/formatting";
import { SegmentedControl } from "./chip-group";
import { EditSheet } from "./edit-sheet";
import { SelectField } from "./select-field";
import { AmountField, TextField } from "./text-field";

const commonFields = {
  name: nameField,
  dueDay: dueDayField,
  categoryId: categoryField,
};

/** Only the field of the chosen kind has to be filled in. */
const fixedBillSchema = z.discriminatedUnion("amountKind", [
  z.object({
    ...commonFields,
    amountKind: z.literal("fixed"),
    amount: amountField,
    percentage: z.string(),
  }),
  z.object({
    ...commonFields,
    amountKind: z.literal("percentage"),
    amount: z.string(),
    percentage: percentageField,
  }),
]);

type TypedFixedBill = z.input<typeof fixedBillSchema>;
type CheckedFixedBill = z.output<typeof fixedBillSchema>;

const amountKindOptions: {
  value: TypedFixedBill["amountKind"];
  label: string;
}[] = [
  { value: "fixed", label: "Valor fixo" },
  { value: "percentage", label: "% do salário" },
];

const billTexts = {
  title: "Nova conta fixa",
  editTitle: "Editar conta fixa",
  submitLabel: "Salvar conta",
  namePlaceholder: "Ex.: aluguel, dízimo",
  removeLabel: "Remover conta",
  removeDescription:
    "Remover esta conta? Ela some deste mês em diante, e os meses anteriores ficam como estão.",
};

const investmentTexts: typeof billTexts = {
  title: "Novo investimento",
  editTitle: "Editar investimento",
  submitLabel: "Salvar investimento",
  namePlaceholder: "Ex.: Tesouro, poupança",
  removeLabel: "Remover investimento",
  removeDescription:
    "Remover este investimento? Ele some deste mês em diante, e os meses anteriores ficam como estão.",
};

export function FixedBillSheet({
  incomes,
  existingBill,
  initialCategoryId = "home",
  onClose,
}: {
  /** What a percentage is calculated on. */
  incomes: Income[];
  existingBill?: FixedBill;
  /** For a new bill; "investments" also changes the texts. */
  initialCategoryId?: CategoryId;
  onClose: () => void;
}) {
  const changeFinances = useChangeFinances();
  const categoryId = existingBill?.categoryId ?? initialCategoryId;
  const texts = categoryId === "investments" ? investmentTexts : billTexts;
  const percentage = existingBill?.incomePercentage;
  const { control, handleSubmit } = useZodForm(fixedBillSchema, {
    defaultValues: {
      name: existingBill?.name ?? "",
      amountKind: percentage ? "percentage" : "fixed",
      amount: formatAmountForInput(existingBill?.amountInCents ?? 0),
      percentage: percentage ? formatDecimal(percentage) : "",
      dueDay: String(existingBill?.dueDay ?? 10),
      categoryId,
    },
  });

  function saveBill(bill: CheckedFixedBill) {
    const { name, dueDay, categoryId } = bill;
    changeFinances(
      saveFixedBill({
        id: existingBill?.id ?? createId(),
        name,
        dueDay,
        categoryId,
        ...(bill.amountKind === "percentage"
          ? {
              amountInCents: getIncomeShareInCents(incomes, bill.percentage),
              incomePercentage: bill.percentage,
            }
          : { amountInCents: bill.amount, incomePercentage: null }),
      }),
    );
    onClose();
  }

  return (
    <EditSheet
      title={existingBill ? texts.editTitle : texts.title}
      submitLabel={texts.submitLabel}
      removal={
        existingBill && {
          label: texts.removeLabel,
          description: texts.removeDescription,
          onRemove: () => {
            changeFinances(removeFixedBill(existingBill.id));
            onClose();
          },
        }
      }
      onSubmit={handleSubmit(saveBill)}
      onClose={onClose}
    >
      <TextField
        control={control}
        name="name"
        label="Nome"
        placeholder={texts.namePlaceholder}
        maxLength={60}
        autoComplete="off"
      />
      <BillAmountFields control={control} incomes={incomes} />
      <Controller
        control={control}
        name="categoryId"
        render={({ field }) => (
          <SelectField
            label="Categoria"
            value={field.value}
            options={CATEGORY_OPTIONS}
            onValueChange={field.onChange}
          />
        )}
      />
      <p className="text-sm text-muted">
        Entra todo mês sem você lançar de novo. O que você mudar não altera os
        meses anteriores já pagos.
      </p>
    </EditSheet>
  );
}

/** Always the same amount, or a share of what the person earns. */
function BillAmountFields({
  control,
  incomes,
}: {
  control: Control<TypedFixedBill, unknown, CheckedFixedBill>;
  incomes: Income[];
}) {
  const amountKind = useWatch({ control, name: "amountKind" });
  const isPercentage = amountKind === "percentage";
  return (
    <>
      <div>
        <p className="mb-1.5 font-semibold">Quanto é por mês?</p>
        <Controller
          control={control}
          name="amountKind"
          render={({ field }) => (
            <SegmentedControl
              label="Quanto é por mês?"
              value={field.value}
              options={amountKindOptions}
              onValueChange={field.onChange}
            />
          )}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {isPercentage ? (
          <TextField
            control={control}
            name="percentage"
            label="Porcentagem"
            suffix="%"
            placeholder="10"
            inputMode="decimal"
            maxLength={6}
            autoComplete="off"
          />
        ) : (
          <AmountField control={control} name="amount" label="Valor" />
        )}
        <TextField
          control={control}
          name="dueDay"
          label="Vence todo dia"
          inputMode="numeric"
        />
      </div>
      {isPercentage && (
        <IncomeShareSummary control={control} incomes={incomes} />
      )}
    </>
  );
}

function IncomeShareSummary({
  control,
  incomes,
}: {
  control: Control<TypedFixedBill, unknown, CheckedFixedBill>;
  incomes: Income[];
}) {
  const typedPercentage = useWatch({ control, name: "percentage" });
  const { data: percentage } = percentageField.safeParse(typedPercentage);
  if (incomes.length === 0)
    return (
      <p className="rounded-[1.125rem] bg-warning-soft px-4.5 py-3.5">
        Falta cadastrar seu salário, em Mais. Até lá, esta conta fica em R$
        0,00.
      </p>
    );
  if (!percentage) return null;
  return (
    <p className="rounded-[1.125rem] bg-brand-soft px-4.5 py-3.5">
      <strong className="block text-xl font-extrabold">
        {formatCurrency(getIncomeShareInCents(incomes, percentage))} por mês
      </strong>
      {formatDecimal(percentage)}% de {formatCurrency(sumAmounts(incomes))}
      {incomes.length > 1 && ", a soma das suas rendas"}. Se o salário mudar, o
      valor muda junto.
    </p>
  );
}
