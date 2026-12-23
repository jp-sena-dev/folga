import type { InstallmentPlan } from "@/types/finances";
import {
  capitalize,
  formatCurrency,
  formatMonthAndYear,
  sumAmounts,
} from "@/utils/formatting";
import { listMoneyBack } from "@/utils/month-forecast";
import { EmptyCard } from "./empty-card";
import { PanelCard } from "@/components/panel-card";

const listFormatter = new Intl.ListFormat("pt-BR", { type: "conjunction" });

/** The months that get lighter because some installment is over. */
export function MoneyBackPanel({
  plans,
  currentMonth,
}: {
  plans: InstallmentPlan[];
  currentMonth: string;
}) {
  const moneyBack = listMoneyBack(plans, currentMonth);
  if (moneyBack.length === 0)
    return (
      <EmptyCard
        title="Quando o dinheiro volta"
        description="Quando houver parcelas em aberto, aqui aparece o mês em que cada uma acaba e quanto volta para você."
        link={{ href: "/parcelas", label: "Ver parcelas" }}
      />
    );
  return (
    <PanelCard
      title="Quando o dinheiro volta"
      description={`Com tudo quitado, são ${formatCurrency(sumAmounts(moneyBack))} a mais por mês.`}
    >
      <ol className="mt-2 divide-y divide-line">
        {moneyBack.map(({ month, planNames, amountInCents }) => (
          <li key={month} className="flex items-center gap-3 py-2.5">
            <p className="min-w-0 flex-1 leading-snug">
              <span className="block font-semibold">
                {capitalize(formatMonthAndYear(month))}
              </span>
              <span className="block text-sm break-words text-muted">
                Já sem as parcelas de {listFormatter.format(planNames)}
              </span>
            </p>
            <strong className="shrink-0">
              + {formatCurrency(amountInCents)}
            </strong>
          </li>
        ))}
      </ol>
    </PanelCard>
  );
}
