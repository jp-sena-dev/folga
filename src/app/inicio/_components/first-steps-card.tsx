import Link from "next/link";
import { Card } from "@/components/card";
import { CheckIcon, ForwardIcon } from "@/components/icons";
import type { Finances } from "@/types/finances";

const listFirstSteps = (finances: Finances) => [
  {
    label: "Diga quanto você ganha",
    href: "/mais",
    isDone: finances.incomes.length > 0,
  },
  {
    label: "Cadastre as contas fixas",
    href: "/gastos",
    isDone: finances.fixedBills.length > 0,
  },
  {
    label: "Diga quanto gasta no dia a dia",
    href: "/mais",
    isDone: finances.everydayBudgetInCents > 0 || finances.expenses.length > 0,
  },
];

export const hasStarted = (finances: Finances) =>
  finances.installmentPlans.length > 0 ||
  listFirstSteps(finances).some(({ isDone }) => isDone);

/** Shown until there is enough to say how much will be left. */
export function FirstStepsCard({ finances }: { finances: Finances }) {
  const steps = listFirstSteps(finances);
  if (steps.every(({ isDone }) => isDone)) return null;
  return (
    <Card>
      <h2 className="mb-1 text-lg font-extrabold tracking-tight">
        Primeiros passos
      </h2>
      <ol className="divide-y divide-line">
        {steps.map(({ label, href, isDone }, index) => (
          <li key={label}>
            <Link href={href} className="flex min-h-14 items-center gap-3 py-2">
              <span
                aria-hidden
                className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-extrabold ${isDone ? "bg-brand text-on-brand" : "border-2 border-outline"}`}
              >
                {isDone ? <CheckIcon className="size-4" /> : index + 1}
              </span>
              <span
                className={`flex-1 font-semibold ${isDone ? "text-muted line-through" : ""}`}
              >
                {label}
                {isDone && <span className="sr-only"> (feito)</span>}
              </span>
              <ForwardIcon className="size-4 text-muted" />
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}
