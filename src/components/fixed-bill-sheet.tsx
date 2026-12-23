"use client";

import { useState } from "react";
import { useChangeFinances } from "@/hooks/use-finances";
import { removeFixedBill, saveFixedBill } from "@/services/finances-service";
import type { FixedBill } from "@/types/finances";
import { CATEGORY_OPTIONS, type CategoryId } from "@/utils/categories";
import { createId } from "@/utils/create-id";
import {
  checkAmount,
  checkName,
  checkWholeNumber,
} from "@/utils/field-validation";
import { formatAmountForInput, parseCurrencyToCents } from "@/utils/formatting";
import { EditSheet } from "./edit-sheet";
import { SelectField } from "./select-field";
import { AmountField, TextField } from "./text-field";

export function FixedBillSheet({
  existingBill,
  onClose,
}: {
  existingBill?: FixedBill;
  onClose: () => void;
}) {
  const save = useChangeFinances(saveFixedBill);
  const remove = useChangeFinances(removeFixedBill);
  const [name, setName] = useState(existingBill?.name ?? "");
  const [amountText, setAmountText] = useState(
    formatAmountForInput(existingBill?.amountInCents ?? 0),
  );
  const [dueDay, setDueDay] = useState(String(existingBill?.dueDay ?? 10));
  const [categoryId, setCategoryId] = useState<CategoryId>(
    existingBill?.categoryId ?? "home",
  );

  return (
    <EditSheet
      title={existingBill ? "Editar conta fixa" : "Nova conta fixa"}
      submitLabel="Salvar conta"
      errors={{
        name: checkName(name),
        amount: checkAmount(amountText),
        dueDay: checkWholeNumber(dueDay, 1, 31),
      }}
      saving={save}
      removal={
        existingBill && {
          isPending: remove.isPending,
          isError: remove.isError,
          label: "Remover conta",
          description:
            "Remover esta conta? Ela some deste mês em diante, e os meses anteriores ficam como estão.",
          onRemove: () =>
            remove.mutate(existingBill.id, { onSuccess: onClose }),
        }
      }
      onSave={() =>
        save.mutate(
          {
            id: existingBill?.id ?? createId(),
            name: name.trim(),
            amountInCents: parseCurrencyToCents(amountText) ?? 0,
            dueDay: Number(dueDay),
            categoryId,
          },
          { onSuccess: onClose },
        )
      }
      onClose={onClose}
    >
      {(errors) => (
        <>
          <TextField
            name="name"
            label="Nome"
            placeholder="Ex.: aluguel"
            maxLength={60}
            autoComplete="off"
            value={name}
            errorMessage={errors.name}
            onValueChange={setName}
          />
          <div className="grid grid-cols-2 gap-3">
            <AmountField
              name="amount"
              label="Valor por mês"
              value={amountText}
              errorMessage={errors.amount}
              onValueChange={setAmountText}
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
          <SelectField
            label="Categoria"
            value={categoryId}
            options={CATEGORY_OPTIONS}
            onValueChange={setCategoryId}
          />
          <p className="text-sm text-muted">
            Entra sozinha todo mês. Mudar o valor não altera os meses já pagos.
          </p>
        </>
      )}
    </EditSheet>
  );
}
