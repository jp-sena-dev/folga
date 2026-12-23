"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { SegmentedControl } from "@/components/chip-group";
import { ExpenseSheet } from "@/components/expense-sheet";
import { FinancesPage } from "@/components/finances-page";
import { PlusIcon } from "@/components/icons";
import { useHomeView, useSaveHomeView } from "@/hooks/use-home-view";
import type { HomeView } from "@/services/home-view-service";
import type { Finances } from "@/types/finances";
import { getMonthOfDate, getTodayDate } from "@/utils/dates";
import { getMonthlyBudget } from "@/utils/monthly-budget";
import { BudgetHero } from "./budget-hero";
import { FirstStepsCard } from "./first-steps-card";
import { HealthCard } from "./health-card";
import { NextMonthsCard } from "./next-months-card";
import { SpendingByCategoryCard } from "./spending-by-category-card";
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
      <Button
        variant="accent"
        className="w-full"
        onClick={() => setIsAddingExpense(true)}
      >
        <PlusIcon />
        Lançar gasto
      </Button>
      <FirstStepsCard finances={finances} />
      {view === "detailed" && (
        <>
          <NextMonthsCard finances={finances} currentMonth={currentMonth} />
          <SpendingByCategoryCard
            finances={finances}
            currentMonth={currentMonth}
          />
          <HealthCard finances={finances} budget={budget} />
        </>
      )}
      <UpcomingPaymentsCard finances={finances} todayDate={todayDate} />
      {isAddingExpense && (
        <ExpenseSheet
          expenses={finances.expenses}
          onClose={() => setIsAddingExpense(false)}
        />
      )}
    </div>
  );
}
