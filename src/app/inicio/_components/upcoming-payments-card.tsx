import { Card } from "@/components/card";
import { CategoryIcon } from "@/components/category-icon";
import { MoneyRow } from "@/components/money-row";
import type { Finances } from "@/types/finances";
import { addDays, getMonthOfDate } from "@/utils/dates";
import { formatDayAndMonth } from "@/utils/formatting";
import { listUpcomingPayments } from "@/utils/upcoming-payments";
import { EmptyCard } from "./empty-card";

const VISIBLE_PAYMENTS = 4;

function describeDueDate(dueDate: string, todayDate: string): string {
  if (dueDate === todayDate) return "vence hoje";
  if (dueDate === addDays(todayDate, 1)) return "vence amanhã";
  if (dueDate < todayDate) return `venceu dia ${Number(dueDate.slice(8))}`;
  return getMonthOfDate(dueDate) === getMonthOfDate(todayDate)
    ? `vence dia ${Number(dueDate.slice(8))}`
    : `vence em ${formatDayAndMonth(dueDate)}`;
}

export function UpcomingPaymentsCard({
  finances,
  todayDate,
}: {
  finances: Finances;
  todayDate: string;
}) {
  const payments = listUpcomingPayments(finances, todayDate);
  if (payments.length === 0)
    return (
      <EmptyCard
        title="Nenhuma conta por vir"
        description="Contas fixas e parcelas aparecem aqui antes de vencer."
        link={{ href: "/gastos", label: "Cadastrar conta fixa" }}
      />
    );
  const endOfWeek = addDays(todayDate, 7);
  const dueSoonCount = payments.filter(
    ({ dueDate }) => dueDate <= endOfWeek,
  ).length;
  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-tight">
          Próximas contas
        </h2>
        {dueSoonCount > 0 && (
          <span className="shrink-0 text-sm text-muted">
            {dueSoonCount} até {formatDayAndMonth(endOfWeek)}
          </span>
        )}
      </div>
      <ul className="mt-1 divide-y divide-line">
        {payments
          .slice(0, VISIBLE_PAYMENTS)
          .map(({ id, name, dueDate, amountInCents, categoryId }) => (
            <li key={id}>
              <MoneyRow
                icon={<CategoryIcon categoryId={categoryId} />}
                title={name}
                detail={describeDueDate(dueDate, todayDate)}
                isLate={dueDate < todayDate}
                amountInCents={amountInCents}
              />
            </li>
          ))}
      </ul>
    </Card>
  );
}
