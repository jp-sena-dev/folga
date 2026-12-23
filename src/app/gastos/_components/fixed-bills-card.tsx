"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CategoryIcon } from "@/components/category-icon";
import { Checkbox } from "@/components/checkbox";
import { EmptyState } from "@/components/empty-state";
import { FixedBillSheet } from "@/components/fixed-bill-sheet";
import { PlusIcon } from "@/components/icons";
import { MoneyRow } from "@/components/money-row";
import { StatusBadge } from "@/components/status-badge";
import { useChangeFinances } from "@/hooks/use-finances";
import type { FixedBill, Income } from "@/types/finances";
import type { CategoryId } from "@/utils/categories";
import { setFixedBillPaid } from "@/utils/finances-changes";
import { listMonthlyBills, type MonthlyBill } from "@/utils/fixed-bills";
import { formatCurrency, formatDecimal, sumAmounts } from "@/utils/formatting";

function describeBill(
  { bill, dueDate, isPaid, isFromStatement }: MonthlyBill,
  todayDate: string,
): string {
  let status = dueDate < todayDate ? "atrasada" : "a pagar";
  if (isPaid) status = isFromStatement ? "veio do extrato" : "paga";
  return [
    `dia ${Number(dueDate.slice(8))}`,
    status,
    // Non-breaking spaces, so the line breaks before it and not inside.
    bill.incomePercentage &&
      `${formatDecimal(bill.incomePercentage)}%\u00a0do\u00a0salário`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function FixedBillsCard({
  fixedBills,
  incomes,
  month,
  todayDate,
}: {
  fixedBills: FixedBill[];
  incomes: Income[];
  month: string;
  todayDate: string;
}) {
  const changeFinances = useChangeFinances();
  const [openSheet, setOpenSheet] = useState<{
    bill?: FixedBill;
    categoryId?: CategoryId;
  } | null>(null);
  const monthlyBills = listMonthlyBills(fixedBills, month);
  return (
    <Card>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold tracking-tight">Contas fixas</h2>
        <StatusBadge tone="positive">entram sozinhas</StatusBadge>
      </div>
      {monthlyBills.length > 0 ? (
        <p className="text-sm text-muted">
          {formatCurrency(sumAmounts(monthlyBills))} no mês. Marque as que já
          pagou.
        </p>
      ) : (
        <EmptyState
          isCompact
          title="Nenhuma conta fixa neste mês"
          description="Aluguel, internet, dízimo, investimento: cadastre uma vez e aparecem todo mês."
        />
      )}
      <ul className="mt-1 divide-y divide-line">
        {monthlyBills.map((monthlyBill) => {
          const { bill, isPaid, dueDate, amountInCents } = monthlyBill;
          return (
            <li key={bill.id} className="flex items-center gap-3">
              <Checkbox
                aria-label={`${bill.name}: paga`}
                checked={isPaid}
                onCheckedChange={(checked) =>
                  changeFinances(
                    setFixedBillPaid(bill.id, month, checked === true),
                  )
                }
              />
              <MoneyRow
                icon={<CategoryIcon categoryId={bill.categoryId} />}
                title={bill.name}
                detail={describeBill(monthlyBill, todayDate)}
                isLate={!isPaid && dueDate < todayDate}
                amountInCents={amountInCents}
                onOpen={() => setOpenSheet({ bill })}
              />
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          variant="secondary"
          className="flex-1 px-2! whitespace-nowrap"
          onClick={() => setOpenSheet({})}
        >
          <PlusIcon />
          Conta fixa
        </Button>
        <Button
          variant="secondary"
          className="flex-1 px-2! whitespace-nowrap"
          onClick={() => setOpenSheet({ categoryId: "investments" })}
        >
          <PlusIcon />
          Investimento
        </Button>
      </div>
      {openSheet && (
        <FixedBillSheet
          incomes={incomes}
          existingBill={openSheet.bill}
          initialCategoryId={openSheet.categoryId}
          onClose={() => setOpenSheet(null)}
        />
      )}
    </Card>
  );
}
