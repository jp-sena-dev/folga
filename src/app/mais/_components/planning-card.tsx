"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { EditSheet } from "@/components/edit-sheet";
import { AmountField } from "@/components/text-field";
import { useChangeFinances } from "@/hooks/use-finances";
import { saveMoneySettings } from "@/services/finances-service";
import type { Finances } from "@/types/finances";
import { checkOptionalAmount } from "@/utils/field-validation";
import {
  formatAmountForInput,
  formatCurrency,
  parseCurrencyToCents,
} from "@/utils/formatting";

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
  const save = useChangeFinances(saveMoneySettings);
  const [everydayText, setEverydayText] = useState(
    formatAmountForInput(finances.everydayBudgetInCents),
  );
  const [reserveText, setReserveText] = useState(
    formatAmountForInput(finances.reserveInCents),
  );
  const [goalText, setGoalText] = useState(
    formatAmountForInput(finances.reserveGoalInCents),
  );
  return (
    <EditSheet
      title="Planejamento"
      errors={{
        everyday: checkOptionalAmount(everydayText),
        reserve: checkOptionalAmount(reserveText),
        reserveGoal: checkOptionalAmount(goalText),
      }}
      saving={save}
      onSave={() =>
        save.mutate(
          {
            everydayBudgetInCents: parseCurrencyToCents(everydayText) ?? 0,
            reserveInCents: parseCurrencyToCents(reserveText) ?? 0,
            reserveGoalInCents: parseCurrencyToCents(goalText) ?? 0,
          },
          { onSuccess: onClose },
        )
      }
      onClose={onClose}
    >
      {(errors) => (
        <>
          <AmountField
            name="everyday"
            label="Quanto quer gastar no dia a dia?"
            hint="Mercado, transporte, lazer. Vazio, o app usa a média dos últimos 3 meses."
            value={everydayText}
            errorMessage={errors.everyday}
            onValueChange={setEverydayText}
          />
          <AmountField
            name="reserve"
            label="Quanto tem guardado?"
            value={reserveText}
            errorMessage={errors.reserve}
            onValueChange={setReserveText}
          />
          <AmountField
            name="reserveGoal"
            label="Quanto quer ter na reserva?"
            hint="Uma boa meta são 3 a 6 meses das suas contas."
            value={goalText}
            errorMessage={errors.reserveGoal}
            onValueChange={setGoalText}
          />
        </>
      )}
    </EditSheet>
  );
}
