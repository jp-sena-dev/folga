import { Card } from "@/components/card";
import { LargeAmount } from "@/components/large-amount";
import { Meter } from "@/components/meter";
import type { Finances } from "@/types/finances";
import { formatCurrency, formatMonthName } from "@/utils/formatting";
import { getOutgoingInCents } from "@/utils/month-forecast";
import { getSpentSoFar, type MonthlyBudget } from "@/utils/monthly-budget";

const listFormatter = new Intl.ListFormat("pt-BR", { type: "conjunction" });

/** What already left this month, next to what the whole month should cost. */
export function SpentSoFarCard({
  finances,
  budget,
}: {
  finances: Finances;
  budget: MonthlyBudget;
}) {
  const spent = getSpentSoFar(finances, budget.month);
  const expectedInCents = getOutgoingInCents(budget);
  const parts = [
    { amountInCents: spent.billsInCents, place: "em contas pagas" },
    { amountInCents: spent.installmentsInCents, place: "em parcelas" },
    { amountInCents: spent.everydayInCents, place: "no dia a dia" },
  ]
    .filter(({ amountInCents }) => amountInCents > 0)
    .map(
      ({ amountInCents, place }) => `${formatCurrency(amountInCents)} ${place}`,
    );
  return (
    <Card>
      <h2 className="text-muted">
        Você já gastou em {formatMonthName(budget.month)}
      </h2>
      <LargeAmount amountInCents={spent.totalInCents} maxSizeInRem={2} />
      {expectedInCents > 0 && (
        <>
          <Meter
            label="Parte do previsto que já foi gasta"
            ratio={spent.totalInCents / expectedInCents}
          />
          <p className="mt-2 text-sm text-muted">
            De {formatCurrency(expectedInCents)} previstos para o mês
            {parts.length > 0 && `: ${listFormatter.format(parts)}`}.
          </p>
        </>
      )}
    </Card>
  );
}
