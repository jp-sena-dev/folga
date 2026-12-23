"use client";

import { useState } from "react";
import { z } from "zod";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { EditSheet } from "@/components/edit-sheet";
import { AmountField } from "@/components/text-field";
import { useChangeFinances } from "@/hooks/use-finances";
import { useZodForm } from "@/hooks/use-zod-form";
import type { Finances } from "@/types/finances";
import { optionalAmountField } from "@/utils/field-schemas";
import { saveMoneySettings } from "@/utils/finances-changes";
import { formatAmountForInput, formatCurrency } from "@/utils/formatting";

const planningSchema = z.object({
  everyday: optionalAmountField,
  reserve: optionalAmountField,
  reserveGoal: optionalAmountField,
});

export function PlanningCard({ finances }: { finances: Finances }) {
  const [isEditing, setIsEditing] = useState(false);
  const items = [
    {
      term: "Dia a dia por mês",
      amountInCents: finances.everydayBudgetInCents,
    },
    { term: "Reserva guardada", amountInCents: finances.reserveInCents },
    { term: "Meta da reserva", amountInCents: finances.reserveGoalInCents },
  ];
  return (
    <Card>
      <h2 className="text-lg font-extrabold tracking-tight">Planejamento</h2>
      <dl className="mt-1 divide-y divide-line">
        {items.map(({ term, amountInCents }) => (
          <div
            key={term}
            className="flex min-h-12 flex-wrap items-center justify-between gap-x-3 py-1"
          >
            <dt>{term}</dt>
            <dd className={amountInCents > 0 ? "font-bold" : "text-muted"}>
              {amountInCents > 0
                ? formatCurrency(amountInCents)
                : "não informado"}
            </dd>
          </div>
        ))}
      </dl>
      <Button
        variant="secondary"
        className="mt-3 w-full"
        onClick={() => setIsEditing(true)}
      >
        Editar planejamento
      </Button>
      {isEditing && (
        <PlanningSheet
          finances={finances}
          onClose={() => setIsEditing(false)}
        />
      )}
    </Card>
  );
}

function PlanningSheet({
  finances,
  onClose,
}: {
  finances: Finances;
  onClose: () => void;
}) {
  const changeFinances = useChangeFinances();
  const { control, handleSubmit } = useZodForm(planningSchema, {
    defaultValues: {
      everyday: formatAmountForInput(finances.everydayBudgetInCents),
      reserve: formatAmountForInput(finances.reserveInCents),
      reserveGoal: formatAmountForInput(finances.reserveGoalInCents),
    },
  });
  return (
    <EditSheet
      title="Planejamento"
      onSubmit={handleSubmit(({ everyday, reserve, reserveGoal }) => {
        changeFinances(
          saveMoneySettings({
            everydayBudgetInCents: everyday,
            reserveInCents: reserve,
            reserveGoalInCents: reserveGoal,
          }),
        );
        onClose();
      })}
      onClose={onClose}
    >
      <AmountField
        control={control}
        name="everyday"
        label="Quanto quer gastar no dia a dia?"
        hint="Mercado, transporte, lazer. Vazio, o app usa a média dos últimos 3 meses."
      />
      <AmountField
        control={control}
        name="reserve"
        label="Quanto tem guardado?"
      />
      <AmountField
        control={control}
        name="reserveGoal"
        label="Quanto quer ter na reserva?"
        hint="Uma boa meta são 3 a 6 meses das suas contas."
      />
    </EditSheet>
  );
}
