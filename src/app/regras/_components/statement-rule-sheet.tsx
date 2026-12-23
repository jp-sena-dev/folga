"use client";

import { Label } from "radix-ui";
import { useState } from "react";
import { Checkbox } from "@/components/checkbox";
import { EditSheet } from "@/components/edit-sheet";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { useChangeFinances } from "@/hooks/use-finances";
import {
  removeStatementRule,
  saveStatementRule,
} from "@/services/finances-service";
import type { StatementRule } from "@/types/finances";
import { CATEGORY_OPTIONS, type CategoryId } from "@/utils/categories";
import { createId } from "@/utils/create-id";
import { normalizeText } from "@/utils/statement-review";

/** Shorter texts would match almost anything. */
const SHORTEST_TEXT = 3;

export function StatementRuleSheet({
  existingRule,
  onClose,
}: {
  existingRule?: StatementRule;
  onClose: () => void;
}) {
  const save = useChangeFinances(saveStatementRule);
  const remove = useChangeFinances(removeStatementRule);
  const [text, setText] = useState(existingRule?.text ?? "");
  const [categoryId, setCategoryId] = useState<CategoryId>(
    existingRule?.categoryId ?? "groceries",
  );
  const [isFixedBill, setIsFixedBill] = useState(
    existingRule?.isFixedBill ?? false,
  );
  return (
    <EditSheet
      title={existingRule ? "Editar regra" : "Nova regra"}
      submitLabel="Salvar regra"
      errors={{
        text:
          normalizeText(text).length < SHORTEST_TEXT
            ? `Digite pelo menos ${SHORTEST_TEXT} letras.`
            : undefined,
      }}
      saving={save}
      removal={
        existingRule && {
          isPending: remove.isPending,
          isError: remove.isError,
          label: "Remover regra",
          description:
            "Remover esta regra? Os gastos já importados continuam como estão.",
          onRemove: () =>
            remove.mutate(existingRule.id, { onSuccess: onClose }),
        }
      }
      onSave={() =>
        save.mutate(
          {
            id: existingRule?.id ?? createId(),
            text: normalizeText(text),
            categoryId,
            isFixedBill,
            timesUsed: existingRule?.timesUsed ?? 0,
          },
          { onSuccess: onClose },
        )
      }
      onClose={onClose}
    >
      {(errors) => (
        <>
          <TextField
            name="text"
            label="Quando o extrato tiver"
            placeholder="Ex.: drogasil"
            hint="Maiúsculas e acentos não importam."
            maxLength={60}
            autoComplete="off"
            value={text}
            errorMessage={errors.text}
            onValueChange={setText}
          />
          <SelectField
            label="Colocar em"
            value={categoryId}
            options={CATEGORY_OPTIONS}
            onValueChange={setCategoryId}
          />
          <Label.Root className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <Checkbox
              checked={isFixedBill}
              onCheckedChange={(checked) => setIsFixedBill(checked === true)}
            />
            É uma conta fixa
          </Label.Root>
        </>
      )}
    </EditSheet>
  );
}
