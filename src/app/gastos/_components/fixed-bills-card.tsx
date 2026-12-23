"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CategoryIcon } from "@/components/category-icon";
import { Checkbox } from "@/components/checkbox";
import { ErrorMessage } from "@/components/feedback-messages";
import { FixedBillSheet } from "@/components/fixed-bill-sheet";
import { PlusIcon } from "@/components/icons";
import { MoneyRow } from "@/components/money-row";
import { StatusBadge } from "@/components/status-badge";
import { useChangeFinances } from "@/hooks/use-finances";
import { setFixedBillPaid } from "@/services/finances-service";
import type { FixedBill } from "@/types/finances";
import { listMonthlyBills, type MonthlyBill } from "@/utils/fixed-bills";
import { formatCurrency, sumAmounts } from "@/utils/formatting";

function describeBill(
  { dueDate, isPaid, isFromStatement }: MonthlyBill,
  todayDate: string,
): string {
  let status = dueDate < todayDate ? "atrasada" : "a pagar";
  if (isPaid) status = isFromStatement ? "veio do extrato" : "paga";
  return `dia ${Number(dueDate.slice(8))} · ${status}`;
}

export function FixedBillsCard({
  fixedBills,
  month,
  todayDate,
}: {
  fixedBills: FixedBill[];
  month: string;
  todayDate: string;
}) {
  const setPaid = useChangeFinances(setFixedBillPaid);
  const [openSheet, setOpenSheet] = useState<{ bill?: FixedBill } | null>(null);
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
        <p className="mt-1 text-muted">
          Aluguel, internet, escola: cadastre uma vez e elas aparecem todo mês.
        </p>
      )}
      <ul className="mt-1 divide-y divide-line">
        {monthlyBills.map((monthlyBill) => {
          const { bill, isPaid, dueDate, amountInCents } = monthlyBill;
          return (
            <li key={bill.id} className="flex items-center gap-3">
              <Checkbox
                aria-label={`${bill.name}: paga`}
                checked={isPaid}
                disabled={setPaid.isPending}
                onCheckedChange={(checked) =>
                  setPaid.mutate({
                    billId: bill.id,
                    month,
                    isPaid: checked === true,
                  })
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
      {setPaid.isError && (
        <ErrorMessage>Não deu para salvar. Tente de novo.</ErrorMessage>
      )}
      <Button
        variant="secondary"
        className="mt-3 w-full"
        onClick={() => setOpenSheet({})}
      >
        <PlusIcon />
        Conta fixa
      </Button>
      {openSheet && (
        <FixedBillSheet
          existingBill={openSheet.bill}
          onClose={() => setOpenSheet(null)}
        />
      )}
    </Card>
  );
}
