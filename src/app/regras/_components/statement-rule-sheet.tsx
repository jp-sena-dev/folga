"use client";

import { Label } from "radix-ui";
import { Controller } from "react-hook-form";
import { z } from "zod";
import { Checkbox } from "@/components/checkbox";
import { EditSheet } from "@/components/edit-sheet";
import { SelectField } from "@/components/select-field";
import { TextField } from "@/components/text-field";
import { useChangeFinances } from "@/hooks/use-finances";
import { useZodForm } from "@/hooks/use-zod-form";
import type { StatementRule } from "@/types/finances";
import { CATEGORY_OPTIONS } from "@/utils/categories";
import { createId } from "@/utils/create-id";
import { categoryField } from "@/utils/field-schemas";
import {
  removeStatementRule,
  saveStatementRule,
} from "@/utils/finances-changes";
import { normalizeText } from "@/utils/statement-review";

/** Shorter texts would match almost anything. */
const SHORTEST_TEXT = 3;

const statementRuleSchema = z.object({
  text: z
    .string()
    .transform(normalizeText)
    .refine(
      (text) => text.length >= SHORTEST_TEXT,
      `Digite pelo menos ${SHORTEST_TEXT} letras.`,
    ),
  categoryId: categoryField,
  isFixedBill: z.boolean(),
});

export function StatementRuleSheet({
  existingRule,
  onClose,
}: {
  existingRule?: StatementRule;
  onClose: () => void;
}) {
  const changeFinances = useChangeFinances();
  const { control, handleSubmit } = useZodForm(statementRuleSchema, {
    defaultValues: {
      text: existingRule?.text ?? "",
      categoryId: existingRule?.categoryId ?? "groceries",
      isFixedBill: existingRule?.isFixedBill ?? false,
    },
  });
  return (
    <EditSheet
      title={existingRule ? "Editar regra" : "Nova regra"}
      submitLabel="Salvar regra"
      removal={
        existingRule && {
          label: "Remover regra",
          description:
            "Remover esta regra? Os gastos já importados continuam como estão.",
          onRemove: () => {
            changeFinances(removeStatementRule(existingRule.id));
            onClose();
          },
        }
      }
      onSubmit={handleSubmit((rule) => {
        changeFinances(
          saveStatementRule({
            ...rule,
            id: existingRule?.id ?? createId(),
            timesUsed: existingRule?.timesUsed ?? 0,
          }),
        );
        onClose();
      })}
      onClose={onClose}
    >
      <TextField
        control={control}
        name="text"
        label="Quando o extrato tiver"
        placeholder="Ex.: drogasil"
        hint="Maiúsculas e acentos não importam."
        maxLength={60}
        autoComplete="off"
      />
      <Controller
        control={control}
        name="categoryId"
        render={({ field }) => (
          <SelectField
            label="Colocar em"
            value={field.value}
            options={CATEGORY_OPTIONS}
            onValueChange={field.onChange}
          />
        )}
      />
      <Label.Root className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
        <Controller
          control={control}
          name="isFixedBill"
          render={({ field }) => (
            <Checkbox
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
            />
          )}
        />
        É uma conta fixa
      </Label.Root>
    </EditSheet>
  );
}
