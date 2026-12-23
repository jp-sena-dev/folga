"use client";

import { useState } from "react";
import { useChangeFinances } from "@/hooks/use-finances";
import { removeExpense, saveExpense } from "@/services/finances-service";
import type { Expense } from "@/types/finances";
import { CATEGORIES, type CategoryId } from "@/utils/categories";
import { createId } from "@/utils/create-id";
import { getTodayDate } from "@/utils/dates";
import { checkAmount, checkDate } from "@/utils/field-validation";
import { formatAmountForInput, parseCurrencyToCents } from "@/utils/formatting";
import { getCategoryIcon } from "./category-icon";
import { ChipGroup, chipClassName } from "./chip-group";
import { EditSheet } from "./edit-sheet";
import { AmountField, TextField } from "./text-field";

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
  const save = useChangeFinances(saveExpense);
  const remove = useChangeFinances(removeExpense);
  const [categories] = useState(() => sortCategoriesByUse(expenses));
  const [amountText, setAmountText] = useState(
    formatAmountForInput(
      existingExpense?.amountInCents ?? initialValues?.amountInCents ?? 0,
    ),
  );
  const [categoryId, setCategoryId] = useState(
    existingExpense?.categoryId ?? categories[0].id,
  );
  const [description, setDescription] = useState(
    existingExpense?.description ?? initialValues?.description ?? "",
  );
  const [date, setDate] = useState(
    existingExpense?.date ?? initialValues?.date ?? getTodayDate(),
  );

  const amountInCents = parseCurrencyToCents(amountText) ?? 0;

  return (
    <EditSheet
      title={existingExpense ? "Editar gasto" : "Novo gasto"}
      submitLabel="Salvar gasto"
      errors={{ amount: checkAmount(amountText), date: checkDate(date) }}
      saving={save}
      removal={
        existingExpense && {
          isPending: remove.isPending,
          isError: remove.isError,
          label: "Remover gasto",
          description: "Remover este gasto?",
          onRemove: () =>
            remove.mutate(existingExpense.id, { onSuccess: onClose }),
        }
      }
      onSave={() =>
        save.mutate(
          {
            id: existingExpense?.id ?? createId(),
            date,
            description: description.trim(),
            amountInCents,
            categoryId,
            importKey: existingExpense?.importKey ?? null,
          },
          { onSuccess: onClose },
        )
      }
      onClose={onClose}
    >
      {(errors) => (
        <>
          <AmountField
            name="amount"
            label="Valor"
            value={amountText}
            errorMessage={errors.amount}
            onValueChange={setAmountText}
          />
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS_IN_CENTS.map((quickAmount) => (
              <button
                key={quickAmount}
                type="button"
                onClick={() =>
                  setAmountText(
                    formatAmountForInput(amountInCents + quickAmount),
                  )
                }
                className={chipClassName}
              >
                + R$ {quickAmount / 100}
              </button>
            ))}
          </div>
          <div>
            <p className="mb-1.5 font-semibold">Categoria</p>
            <ChipGroup
              label="Categoria"
              value={categoryId}
              onValueChange={setCategoryId}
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
          </div>
          <TextField
            name="description"
            label="Descrição (opcional)"
            placeholder="Ex.: feira"
            maxLength={80}
            autoComplete="off"
            value={description}
            onValueChange={setDescription}
          />
          <TextField
            name="date"
            label="Dia"
            type="date"
            value={date}
            errorMessage={errors.date}
            onValueChange={setDate}
          />
        </>
      )}
    </EditSheet>
  );
}
