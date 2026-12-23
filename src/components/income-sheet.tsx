"use client";

import { z } from "zod";
import { useChangeFinances } from "@/hooks/use-finances";
import { useZodForm } from "@/hooks/use-zod-form";
import type { Income } from "@/types/finances";
import { createId } from "@/utils/create-id";
import { amountField, nameField } from "@/utils/field-schemas";
import { removeIncome, saveIncome } from "@/utils/finances-changes";
import { formatAmountForInput } from "@/utils/formatting";
import { EditSheet } from "./edit-sheet";
import { AmountField, TextField } from "./text-field";

const incomeSchema = z.object({ amount: amountField, name: nameField });

export function IncomeSheet({
  existingIncome,
  onClose,
}: {
  existingIncome?: Income;
  onClose: () => void;
}) {
  const changeFinances = useChangeFinances();
  const { control, handleSubmit } = useZodForm(incomeSchema, {
    defaultValues: {
      amount: formatAmountForInput(existingIncome?.amountInCents ?? 0),
      name: existingIncome?.name ?? "Salário",
    },
  });
  return (
    <EditSheet
      title={existingIncome ? "Editar renda" : "Nova renda"}
      submitLabel="Salvar renda"
      removal={
        existingIncome && {
          label: "Remover renda",
          description: "Remover esta renda? Ela deixa de contar nos meses.",
          onRemove: () => {
            changeFinances(removeIncome(existingIncome.id));
            onClose();
          },
        }
      }
      onSubmit={handleSubmit(({ amount, name }) => {
        changeFinances(
          saveIncome({
            id: existingIncome?.id ?? createId(),
            name,
            amountInCents: amount,
          }),
        );
        onClose();
      })}
      onClose={onClose}
    >
      <AmountField
        control={control}
        name="amount"
        label="Quanto entra por mês?"
      />
      <TextField
        control={control}
        name="name"
        label="Nome"
        maxLength={60}
        autoComplete="off"
      />
    </EditSheet>
  );
}
