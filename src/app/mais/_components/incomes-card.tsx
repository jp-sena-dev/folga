"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { EditSheet } from "@/components/edit-sheet";
import { PlusIcon } from "@/components/icons";
import { MoneyRow } from "@/components/money-row";
import { AmountField, TextField } from "@/components/text-field";
import { useChangeFinances } from "@/hooks/use-finances";
import { removeIncome, saveIncome } from "@/services/finances-service";
import type { Income } from "@/types/finances";
import { createId } from "@/utils/create-id";
import { checkAmount, checkName } from "@/utils/field-validation";
import {
  formatAmountForInput,
  formatCurrency,
  parseCurrencyToCents,
  sumAmounts,
} from "@/utils/formatting";

export function IncomesCard({ incomes }: { incomes: Income[] }) {
  const [openSheet, setOpenSheet] = useState<{ income?: Income } | null>(null);
  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-tight">Renda</h2>
        {incomes.length > 1 && (
          <span className="shrink-0 text-sm text-muted">
            {formatCurrency(sumAmounts(incomes))} por mês
          </span>
        )}
      </div>
      {incomes.length === 0 && (
        <p className="mt-1 text-muted">
          Salário e o que mais entra todo mês, já com os descontos.
        </p>
      )}
      <ul className="divide-y divide-line">
        {incomes.map((income) => (
          <li key={income.id}>
            <MoneyRow
              title={income.name}
              amountInCents={income.amountInCents}
              onOpen={() => setOpenSheet({ income })}
            />
          </li>
        ))}
      </ul>
      <Button
        variant={incomes.length > 0 ? "secondary" : "accent"}
        className="mt-3 w-full"
        onClick={() => setOpenSheet({})}
      >
        <PlusIcon />
        Renda
      </Button>
      {openSheet && (
        <IncomeSheet
          existingIncome={openSheet.income}
          onClose={() => setOpenSheet(null)}
        />
      )}
    </Card>
  );
}

function IncomeSheet({
  existingIncome,
  onClose,
}: {
  existingIncome?: Income;
  onClose: () => void;
}) {
  const save = useChangeFinances(saveIncome);
  const remove = useChangeFinances(removeIncome);
  const [name, setName] = useState(existingIncome?.name ?? "Salário");
  const [amountText, setAmountText] = useState(
    formatAmountForInput(existingIncome?.amountInCents ?? 0),
  );
  return (
    <EditSheet
      title={existingIncome ? "Editar renda" : "Nova renda"}
      submitLabel="Salvar renda"
      errors={{ amount: checkAmount(amountText), name: checkName(name) }}
      saving={save}
      removal={
        existingIncome && {
          isPending: remove.isPending,
          isError: remove.isError,
          label: "Remover renda",
          description: "Remover esta renda? Ela deixa de contar nos meses.",
          onRemove: () =>
            remove.mutate(existingIncome.id, { onSuccess: onClose }),
        }
      }
      onSave={() =>
        save.mutate(
          {
            id: existingIncome?.id ?? createId(),
            name: name.trim(),
            amountInCents: parseCurrencyToCents(amountText) ?? 0,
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
            label="Quanto entra por mês?"
            value={amountText}
            errorMessage={errors.amount}
            onValueChange={setAmountText}
          />
          <TextField
            name="name"
            label="Nome"
            maxLength={60}
            autoComplete="off"
            value={name}
            errorMessage={errors.name}
            onValueChange={setName}
          />
        </>
      )}
    </EditSheet>
  );
}
