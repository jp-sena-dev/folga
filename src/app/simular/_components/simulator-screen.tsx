"use client";

import { useRouter } from "next/navigation";
import { Form } from "radix-ui";
import { useState } from "react";
import { Controller, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/button";
import { ChipGroup } from "@/components/chip-group";
import { EmptyState } from "@/components/empty-state";
import { ExpenseSheet } from "@/components/expense-sheet";
import { FinancesPage } from "@/components/finances-page";
import { PlusIcon } from "@/components/icons";
import { CalculatorIllustration } from "@/components/illustrations";
import { IncomeSheet } from "@/components/income-sheet";
import { InstallmentPlanSheet } from "@/components/installment-plan-sheet";
import { PageTitle } from "@/components/page-title";
import { AmountField, TextField } from "@/components/text-field";
import { useZodForm } from "@/hooks/use-zod-form";
import type { Finances } from "@/types/finances";
import { getMonthOfDate, getTodayDate } from "@/utils/dates";
import {
  createWholeNumberField,
  optionalAmountField,
  optionalTextField,
} from "@/utils/field-schemas";
import { simulatePurchase } from "@/utils/purchase-simulation";
import { PurchasePreview } from "./purchase-preview";
import { PurchaseVerdict } from "./purchase-verdict";
import { TermComparisonCard } from "./term-comparison-card";

const COMMON_TERMS = [1, 3, 6, 10, 12];
const CUSTOM_TERM = "custom";
const LONGEST_TERM = 480;

const termOptions = [
  ...COMMON_TERMS.map((term) => ({
    value: String(term),
    label: term === 1 ? "À vista" : `${term}x`,
  })),
  { value: CUSTOM_TERM, label: "Outro" },
];

const purchaseFields = {
  amount: optionalAmountField,
  name: optionalTextField,
};

/** The typed number of installments only counts when "Outro" is chosen. */
const purchaseSchema = z
  .discriminatedUnion("chosenTerm", [
    z.object({
      ...purchaseFields,
      chosenTerm: z.literal(CUSTOM_TERM),
      customTerm: createWholeNumberField(1, LONGEST_TERM),
    }),
    z.object({
      ...purchaseFields,
      chosenTerm: z.enum(COMMON_TERMS.map(String)),
      customTerm: z.string(),
    }),
  ])
  .transform(({ amount, name, chosenTerm, customTerm }) => ({
    totalInCents: amount,
    name,
    term: Number(chosenTerm === CUSTOM_TERM ? customTerm : chosenTerm),
  }));

export function SimulatorScreen() {
  return (
    <FinancesPage activeTab="simulator">
      {(finances) => (
        <>
          <PageTitle description="Veja como o mês fica antes de comprar.">
            Posso comprar?
          </PageTitle>
          {finances.incomes.length > 0 ? (
            <Simulator finances={finances} />
          ) : (
            <MissingIncomeNotice />
          )}
        </>
      )}
    </FinancesPage>
  );
}

function MissingIncomeNotice() {
  const [isAddingIncome, setIsAddingIncome] = useState(false);
  return (
    <>
      <EmptyState
        illustration={<CalculatorIllustration />}
        title="Falta a sua renda"
        description="Com quanto você ganha por mês, o app calcula se a compra cabe."
      >
        <Button
          variant="accent"
          className="w-full"
          onClick={() => setIsAddingIncome(true)}
        >
          <PlusIcon />
          Cadastrar renda
        </Button>
      </EmptyState>
      {isAddingIncome && (
        <IncomeSheet onClose={() => setIsAddingIncome(false)} />
      )}
    </>
  );
}

function Simulator({ finances }: { finances: Finances }) {
  const { control, setValue } = useZodForm(purchaseSchema, {
    mode: "onChange",
    defaultValues: { amount: "", name: "", chosenTerm: "10", customTerm: "24" },
  });
  const typedPurchase = useWatch({ control });
  const { data: purchase } = purchaseSchema.safeParse(typedPurchase);

  return (
    <div className="space-y-4">
      <Form.Root
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="space-y-4"
      >
        <AmountField control={control} name="amount" label="Quanto custa?" />
        <TextField
          control={control}
          name="name"
          label="O que é? (opcional)"
          placeholder="Ex.: celular"
          maxLength={60}
          autoComplete="off"
        />
        <div>
          <p className="mb-1.5 font-semibold">Em quantas vezes?</p>
          <Controller
            control={control}
            name="chosenTerm"
            render={({ field }) => (
              <ChipGroup
                label="Em quantas vezes?"
                value={field.value}
                options={termOptions}
                onValueChange={field.onChange}
              />
            )}
          />
        </div>
        {typedPurchase.chosenTerm === CUSTOM_TERM && (
          <TextField
            control={control}
            name="customTerm"
            label="Número de parcelas"
            inputMode="numeric"
          />
        )}
      </Form.Root>
      {purchase && purchase.totalInCents > 0 ? (
        <SimulationResult
          finances={finances}
          purchase={purchase}
          onChooseTerm={(term) =>
            setValue(
              "chosenTerm",
              COMMON_TERMS.includes(term) ? String(term) : CUSTOM_TERM,
            )
          }
        />
      ) : (
        <EmptyState
          isCompact
          illustration={<CalculatorIllustration />}
          title="A resposta aparece aqui"
          description="Digite quanto custa para ver se cabe e comparar os prazos."
        />
      )}
    </div>
  );
}

function SimulationResult({
  finances,
  purchase: { totalInCents, name, term },
  onChooseTerm,
}: {
  finances: Finances;
  purchase: z.output<typeof purchaseSchema>;
  onChooseTerm: (term: number) => void;
}) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const currentMonth = getMonthOfDate(getTodayDate());
  const simulate = (installmentCount: number) =>
    simulatePurchase(finances, totalInCents, installmentCount, currentMonth);
  const simulation = simulate(term);
  const comparedTerms = [...new Set([...COMMON_TERMS, term])].sort(
    (first, second) => first - second,
  );

  return (
    <>
      <PurchaseVerdict simulation={simulation} />
      <Button
        variant="accent"
        className="w-full"
        onClick={() => setIsAdding(true)}
      >
        <PlusIcon />
        {term === 1 ? "Lançar como gasto" : "Adicionar às parcelas"}
      </Button>
      <PurchasePreview
        finances={finances}
        simulation={simulation}
        purchaseName={name}
        currentMonth={currentMonth}
      />
      <TermComparisonCard
        simulations={comparedTerms.map(simulate)}
        chosenTerm={term}
        onChooseTerm={onChooseTerm}
      />
      {isAdding && term === 1 && (
        <ExpenseSheet
          expenses={finances.expenses}
          initialValues={{ amountInCents: totalInCents, description: name }}
          onClose={() => setIsAdding(false)}
        />
      )}
      {isAdding && term > 1 && (
        <InstallmentPlanSheet
          initialValues={{
            name,
            totalInCents,
            installmentCount: term,
            firstMonth: simulation.firstMonth,
          }}
          onClose={() => setIsAdding(false)}
          onSaved={() => {
            // Next.js keeps this page as it was, so close before leaving.
            setIsAdding(false);
            router.push("/parcelas");
          }}
        />
      )}
    </>
  );
}
