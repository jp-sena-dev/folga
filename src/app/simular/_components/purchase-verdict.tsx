import {
  capitalize,
  formatCurrency,
  formatMonthAndYear,
  formatPercentage,
} from "@/utils/formatting";
import type { BudgetStatus } from "@/utils/monthly-budget";
import type { PurchaseSimulation } from "@/utils/purchase-simulation";

const verdicts: Record<BudgetStatus, { title: string; className: string }> = {
  comfortable: { title: "Pode, cabe com folga", className: "bg-brand" },
  tight: { title: "Cabe, mas aperta", className: "bg-amber" },
  short: { title: "Melhor não agora", className: "bg-danger-fill" },
};

export function PurchaseVerdict({
  simulation,
}: {
  simulation: PurchaseSimulation;
}) {
  const { status, installmentCount, installmentInCents, tightestMonth } =
    simulation;
  const { title, className } = verdicts[status];
  const { leftoverInCents, debtRatio, month } = tightestMonth;
  const isCashPurchase = installmentCount === 1;
  return (
    <section
      aria-live="polite"
      className={`rounded-[1.625rem] p-5 text-on-brand ${className}`}
    >
      <h2 className="text-[1.625rem] leading-tight font-extrabold tracking-tight">
        {title}
      </h2>
      <p className="mt-2 font-semibold">
        {isCashPurchase
          ? `${formatCurrency(installmentInCents)} à vista.`
          : `${installmentCount}x de ${formatCurrency(installmentInCents)}.`}{" "}
        {isCashPurchase
          ? "Neste mês"
          : `No mês mais apertado (${formatMonthAndYear(month)})`}
        {leftoverInCents < 0
          ? ` vão faltar ${formatCurrency(-leftoverInCents)}.`
          : ` ainda sobram ${formatCurrency(leftoverInCents)}.`}
      </p>
      {!isCashPurchase && (
        <p className="mt-1 text-sm">
          {capitalize(formatMonthAndYear(month))} fica com{" "}
          {formatPercentage(debtRatio)} da renda em parcelas. Até 30% está
          tranquilo.
        </p>
      )}
    </section>
  );
}
