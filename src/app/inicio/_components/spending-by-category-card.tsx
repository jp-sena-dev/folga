import { Card } from "@/components/card";
import type { Expense } from "@/types/finances";
import { getCategoryLabel } from "@/utils/categories";
import { formatCurrency, sumAmounts } from "@/utils/formatting";
import { sumExpensesByCategory } from "@/utils/monthly-budget";
import { EmptyCard } from "./empty-card";

export function SpendingByCategoryCard({
  expenses,
  periodName,
}: {
  expenses: Expense[];
  /** "dezembro" or "2026". */
  periodName: string;
}) {
  if (expenses.length === 0)
    return (
      <EmptyCard
        title="Pra onde foi"
        description={`Nenhum gasto lançado em ${periodName}. Aqui aparece quanto foi para cada categoria.`}
      />
    );
  const totals = sumExpensesByCategory(expenses);
  return (
    <Card>
      <h2 className="text-lg font-extrabold tracking-tight">Pra onde foi</h2>
      <p className="text-sm text-muted">
        {formatCurrency(sumAmounts(expenses))} no dia a dia em {periodName}.
      </p>
      <ul className="mt-3 space-y-2.5 text-sm">
        {totals.map(({ categoryId, amountInCents }) => (
          <li
            key={categoryId}
            className="grid grid-cols-[5.75rem_minmax(0,1fr)_auto] items-center gap-2.5"
          >
            <span>{getCategoryLabel(categoryId)}</span>
            <span aria-hidden>
              <span
                className="block h-2.5 min-w-1 rounded-full bg-brand"
                style={{
                  width: `${(amountInCents / totals[0].amountInCents) * 100}%`,
                }}
              />
            </span>
            <strong className="font-bold">
              {formatCurrency(amountInCents)}
            </strong>
          </li>
        ))}
      </ul>
    </Card>
  );
}
