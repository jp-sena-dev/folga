"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { PlusIcon } from "@/components/icons";
import { IncomeSheet } from "@/components/income-sheet";
import { MoneyRow } from "@/components/money-row";
import type { Income } from "@/types/finances";
import { formatCurrency, sumAmounts } from "@/utils/formatting";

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
