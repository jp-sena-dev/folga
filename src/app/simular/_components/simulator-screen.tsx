"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Form } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/button";
import { ChipGroup } from "@/components/chip-group";
import { ExpenseSheet } from "@/components/expense-sheet";
import { FinancesPage } from "@/components/finances-page";
import { PlusIcon } from "@/components/icons";
import { InstallmentPlanSheet } from "@/components/installment-plan-sheet";
import { PageTitle } from "@/components/page-title";
import { AmountField, TextField } from "@/components/text-field";
import type { Finances } from "@/types/finances";
import { getMonthOfDate, getTodayDate } from "@/utils/dates";
import { checkWholeNumber } from "@/utils/field-validation";
import { parseCurrencyToCents } from "@/utils/formatting";
import { simulatePurchase } from "@/utils/purchase-simulation";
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
  return (
    <div className="rounded-[1.375rem] bg-soft p-5">
      <p className="mb-4 font-semibold">
        Para responder, o app precisa saber quanto você ganha por mês.
      </p>
      <Button asChild variant="accent" className="w-full">
        <Link href="/mais">Cadastrar minha renda</Link>
      </Button>
    </div>
  );
}

function Simulator({ finances }: { finances: Finances }) {
  const router = useRouter();
  const [amountText, setAmountText] = useState("");
  const [name, setName] = useState("");
  const [chosenTerm, setChosenTerm] = useState("10");
  const [customTermText, setCustomTermText] = useState("24");
  const [isAdding, setIsAdding] = useState(false);

  const currentMonth = getMonthOfDate(getTodayDate());
  const totalInCents = parseCurrencyToCents(amountText) ?? 0;
  const isCustomTerm = chosenTerm === CUSTOM_TERM;
  const termError = isCustomTerm
    ? checkWholeNumber(customTermText, 1, LONGEST_TERM)
    : undefined;
  const term = Number(isCustomTerm ? customTermText : chosenTerm);
  const simulate = (installmentCount: number) =>
    simulatePurchase(finances, totalInCents, installmentCount, currentMonth);
  const simulation = totalInCents > 0 && !termError ? simulate(term) : null;
  const comparedTerms = [...new Set([...COMMON_TERMS, term])].sort(
    (first, second) => first - second,
  );

  function chooseTerm(newTerm: number) {
    const isCommon = COMMON_TERMS.includes(newTerm);
    setChosenTerm(isCommon ? String(newTerm) : CUSTOM_TERM);
  }

  return (
    <div className="space-y-4">
      <Form.Root
        noValidate
        onSubmit={(event) => event.preventDefault()}
        className="space-y-4"
      >
        <AmountField
          name="amount"
          label="Quanto custa?"
          autoComplete="off"
          value={amountText}
          errorMessage={
            amountText && totalInCents === 0
              ? "Digite um valor, como 1.500,00."
              : undefined
          }
          onValueChange={setAmountText}
        />
        <TextField
          name="name"
          label="O que é? (opcional)"
          placeholder="Ex.: celular"
          maxLength={60}
          autoComplete="off"
          value={name}
          onValueChange={setName}
        />
        <div>
          <p className="mb-1.5 font-semibold">Em quantas vezes?</p>
          <ChipGroup
            label="Em quantas vezes?"
            value={chosenTerm}
            options={termOptions}
            onValueChange={setChosenTerm}
          />
        </div>
        {isCustomTerm && (
          <TextField
            name="customTerm"
            label="Número de parcelas"
            inputMode="numeric"
            value={customTermText}
            errorMessage={termError}
            onValueChange={setCustomTermText}
          />
        )}
      </Form.Root>
      {simulation && (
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
          <TermComparisonCard
            simulations={comparedTerms.map(simulate)}
            chosenTerm={term}
            onChooseTerm={chooseTerm}
          />
        </>
      )}
      {isAdding && simulation && term === 1 && (
        <ExpenseSheet
          expenses={finances.expenses}
          initialValues={{ amountInCents: totalInCents, description: name }}
          onClose={() => setIsAdding(false)}
        />
      )}
      {isAdding && simulation && term > 1 && (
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
    </div>
  );
}
