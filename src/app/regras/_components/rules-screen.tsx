"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { CategoryIcon } from "@/components/category-icon";
import { EmptyState } from "@/components/empty-state";
import { FinancesPage } from "@/components/finances-page";
import { ForwardIcon, PlusIcon } from "@/components/icons";
import { PriceTagIllustration } from "@/components/illustrations";
import { PageTitle } from "@/components/page-title";
import type { StatementRule } from "@/types/finances";
import { getCategoryLabel } from "@/utils/categories";
import { StatementRuleSheet } from "./statement-rule-sheet";

function describeRule({ categoryId, isFixedBill, timesUsed }: StatementRule) {
  const usage =
    timesUsed === 0
      ? "ainda não usada"
      : `usada ${timesUsed} ${timesUsed === 1 ? "vez" : "vezes"}`;
  return [getCategoryLabel(categoryId), isFixedBill && "conta fixa", usage]
    .filter(Boolean)
    .join(" · ");
}

export function RulesScreen() {
  return (
    <FinancesPage activeTab="more" backLink={{ href: "/mais", label: "Mais" }}>
      {({ statementRules }) => <Rules rules={statementRules} />}
    </FinancesPage>
  );
}

function Rules({ rules }: { rules: StatementRule[] }) {
  const [openSheet, setOpenSheet] = useState<{ rule?: StatementRule } | null>(
    null,
  );
  const addButton = (
    <Button
      variant={rules.length > 0 ? "secondary" : "accent"}
      className="w-full"
      onClick={() => setOpenSheet({})}
    >
      <PlusIcon />
      Nova regra
    </Button>
  );
  return (
    <>
      <PageTitle description="Quando o extrato tiver o texto, o gasto já entra na categoria.">
        Regras
      </PageTitle>
      {rules.length === 0 ? (
        <EmptyState
          illustration={<PriceTagIllustration />}
          title="Nenhuma regra"
          description="Crie uma aqui ou marque “Lembrar” ao importar um extrato."
        >
          {addButton}
        </EmptyState>
      ) : (
        <div className="space-y-4">
          <Card asChild>
            <ul className="divide-y divide-line py-2!">
              {[...rules]
                .sort((first, second) => second.timesUsed - first.timesUsed)
                .map((rule) => (
                  <li key={rule.id}>
                    <button
                      type="button"
                      onClick={() => setOpenSheet({ rule })}
                      className="flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-xl py-2 text-left hover:opacity-75"
                    >
                      <CategoryIcon categoryId={rule.categoryId} />
                      <span className="min-w-0 flex-1 leading-snug">
                        <span className="block font-semibold wrap-anywhere">
                          {rule.text}
                        </span>
                        <span className="block text-sm text-muted">
                          {describeRule(rule)}
                        </span>
                      </span>
                      <ForwardIcon className="size-4 shrink-0 text-muted" />
                    </button>
                  </li>
                ))}
            </ul>
          </Card>
          {addButton}
        </div>
      )}
      {openSheet && (
        <StatementRuleSheet
          existingRule={openSheet.rule}
          onClose={() => setOpenSheet(null)}
        />
      )}
    </>
  );
}
