"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { SegmentedControl } from "@/components/chip-group";
import { EmptyState } from "@/components/empty-state";
import { ExpenseSheet } from "@/components/expense-sheet";
import { FinancesPage } from "@/components/finances-page";
import { PlusIcon } from "@/components/icons";
import { EmptyChartIllustration } from "@/components/illustrations";
import { useHomeView, useSaveHomeView } from "@/hooks/use-home-view";
import type { HomeView } from "@/services/home-view-service";
import type { Finances } from "@/types/finances";
import { getMonthOfDate, getTodayDate } from "@/utils/dates";
import { getMonthlyBudget } from "@/utils/monthly-budget";
import { BudgetHero } from "./budget-hero";
import { DetailedPanels } from "./detailed-panels";
import { FirstStepsCard, hasStarted } from "./first-steps-card";
import { NextMonthsCard } from "./next-months-card";
import { SpentSoFarCard } from "./spent-so-far-card";
import { UpcomingPaymentsCard } from "./upcoming-payments-card";

const viewOptions: { value: HomeView; label: string }[] = [
  { value: "compact", label: "Enxuta" },
  { value: "detailed", label: "Detalhada" },
];

export function HomeScreen() {
  return (
    <FinancesPage activeTab="home">
      {(finances) => <Home finances={finances} />}
    </FinancesPage>
  );
}

function Home({ finances }: { finances: Finances }) {
  const { data: view = "compact" } = useHomeView();
  const saveView = useSaveHomeView();
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const todayDate = getTodayDate();
  const currentMonth = getMonthOfDate(todayDate);
  const budget = getMonthlyBudget(finances, currentMonth, currentMonth);

  const expenseSheet = isAddingExpense && (
    <ExpenseSheet
      expenses={finances.expenses}
      onClose={() => setIsAddingExpense(false)}
    />
  );
  const addExpenseButton = (
    <Button
      variant="accent"
      className="w-full"
      onClick={() => setIsAddingExpense(true)}
    >
      <PlusIcon />
      Lançar gasto
    </Button>
  );

  if (!hasStarted(finances))
    return (
      <>
        <h1 className="sr-only">Início</h1>
        <EmptyState
          isCompact
          illustration={<EmptyChartIllustration />}
          title="Vamos ver se vai sobrar?"
          description="Com três informações o app já diz quanto sobra no mês e quanto dá para gastar por dia."
        />
        <div className="mt-4 space-y-4">
          <FirstStepsCard finances={finances} />
          {addExpenseButton}
        </div>
        {expenseSheet}
      </>
    );

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Início</h1>
      <SegmentedControl
        label="Como ver o mês"
        value={view}
        options={viewOptions}
        onValueChange={(newView) => saveView.mutate(newView)}
      />
      <BudgetHero
        finances={finances}
        budget={budget}
        todayDate={todayDate}
        showsBreakdown={view === "detailed"}
      />
      {addExpenseButton}
      <FirstStepsCard finances={finances} />
      <SpentSoFarCard finances={finances} budget={budget} />
      {view === "compact" && (
        <NextMonthsCard finances={finances} currentMonth={currentMonth} />
      )}
      <UpcomingPaymentsCard finances={finances} todayDate={todayDate} />
      {view === "detailed" && (
        <DetailedPanels
          finances={finances}
          budget={budget}
          todayDate={todayDate}
        />
      )}
      {expenseSheet}
    </div>
  );
}
