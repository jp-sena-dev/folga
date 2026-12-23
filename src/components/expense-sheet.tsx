"use client";

import { useState } from "react";
import { Controller } from "react-hook-form";
import { z } from "zod";
import { useChangeFinances } from "@/hooks/use-finances";
import { useZodForm } from "@/hooks/use-zod-form";
import type { Expense } from "@/types/finances";
import { CATEGORIES, type CategoryId } from "@/utils/categories";
import { createId } from "@/utils/create-id";
import { getTodayDate } from "@/utils/dates";
import {
  amountField,
  categoryField,
  dateField,
  optionalTextField,
} from "@/utils/field-schemas";
import { removeExpense, saveExpense } from "@/utils/finances-changes";
import { formatAmountForInput, parseCurrencyToCents } from "@/utils/formatting";
import { getCategoryIcon } from "./category-icon";
import { ChipGroup, chipClassName } from "./chip-group";
import { EditSheet } from "./edit-sheet";
import { AmountField, TextField } from "./text-field";

const expenseSchema = z.object({
  amount: amountField,
  categoryId: categoryField,
  description: optionalTextField,
  date: dateField,
});

const QUICK_AMOUNTS_IN_CENTS = [1000, 2000, 5000, 10000];

/** The categories the person uses most come first. */
function sortCategoriesByUse(expenses: Expense[]) {
  const countUses = (categoryId: CategoryId) =>
    expenses.filter((expense) => expense.categoryId === categoryId).length;
  return [...CATEGORIES].sort(
    (first, second) => countUses(second.id) - countUses(first.id),
  );
}

export function ExpenseSheet({
  expenses,
  existingExpense,
  initialValues,
  onClose,
}: {
  expenses: Expense[];
  existingExpense?: Expense;
  /** Fills in a new expense, e.g. from the simulator. */
  initialValues?: Partial<
    Pick<Expense, "amountInCents" | "description" | "date">
  >;
  onClose: () => void;
}) {
  const changeFinances = useChangeFinances();
  const [categories] = useState(() => sortCategoriesByUse(expenses));
  const initialExpense = existingExpense ?? initialValues;
  const { control, handleSubmit, getValues, setValue } = useZodForm(
    expenseSchema,
    {
      defaultValues: {
        amount: formatAmountForInput(initialExpense?.amountInCents ?? 0),
        categoryId: existingExpense?.categoryId ?? categories[0].id,
        description: initialExpense?.description ?? "",
        date: initialExpense?.date ?? getTodayDate(),
      },
    },
  );

  function addToAmount(quickAmount: number) {
    const typedAmount = parseCurrencyToCents(getValues("amount")) ?? 0;
    setValue("amount", formatAmountForInput(typedAmount + quickAmount), {
      shouldValidate: true,
    });
  }

  return (
    <EditSheet
      title={existingExpense ? "Editar gasto" : "Novo gasto"}
      submitLabel="Salvar gasto"
      removal={
        existingExpense && {
          label: "Remover gasto",
          description: "Remover este gasto?",
          onRemove: () => {
            changeFinances(removeExpense(existingExpense.id));
            onClose();
          },
        }
      }
      onSubmit={handleSubmit(({ amount, ...expense }) => {
        changeFinances(
          saveExpense({
            ...expense,
            id: existingExpense?.id ?? createId(),
            amountInCents: amount,
            importKey: existingExpense?.importKey ?? null,
          }),
        );
        onClose();
      })}
      onClose={onClose}
    >
      <AmountField control={control} name="amount" label="Valor" />
      <div className="flex flex-wrap gap-2">
        {QUICK_AMOUNTS_IN_CENTS.map((quickAmount) => (
          <button
            key={quickAmount}
            type="button"
            onClick={() => addToAmount(quickAmount)}
            className={chipClassName}
          >
            + R$ {quickAmount / 100}
          </button>
        ))}
      </div>
      <div>
        <p className="mb-1.5 font-semibold">Categoria</p>
        <Controller
          control={control}
          name="categoryId"
          render={({ field }) => (
            <ChipGroup
              label="Categoria"
              value={field.value}
              onValueChange={field.onChange}
              options={categories.map(({ id, label }) => {
                const Icon = getCategoryIcon(id);
                return {
                  value: id,
                  label: (
                    <>
                      <Icon className="size-4" />
                      {label}
                    </>
                  ),
                };
              })}
            />
          )}
        />
      </div>
      <TextField
        control={control}
        name="description"
        label="Descrição (opcional)"
        placeholder="Ex.: feira"
        maxLength={80}
        autoComplete="off"
      />
      <TextField control={control} name="date" label="Dia" type="date" />
    </EditSheet>
  );
}
