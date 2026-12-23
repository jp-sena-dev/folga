"use client";

import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { SegmentedControl } from "@/components/chip-group";
import { ErrorMessage } from "@/components/feedback-messages";
import { StatusBadge } from "@/components/status-badge";
import { useChangeFinances } from "@/hooks/use-finances";
import { importStatement } from "@/services/finances-service";
import type { Finances } from "@/types/finances";
import { formatCurrency, sumAmounts } from "@/utils/formatting";
import type { StatementFile, StatementKind } from "@/utils/statement-file";
import {
  buildStatementLines,
  type StatementLine,
} from "@/utils/statement-review";
import { StatementLineItem } from "./statement-line-item";

const kindOptions: { value: StatementKind; label: string }[] = [
  { value: "account", label: "Conta" },
  { value: "card", label: "Fatura do cartão" },
];

type ReviewProps = {
  finances: Finances;
  statement: StatementFile;
  onImported: (count: number) => void;
};

export function StatementReview(props: ReviewProps) {
  const [kind, setKind] = useState(props.statement.kind);
  // Another file starts with its own guess.
  const [reviewedStatement, setReviewedStatement] = useState(props.statement);
  if (reviewedStatement !== props.statement) {
    setReviewedStatement(props.statement);
    setKind(props.statement.kind);
  }
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1.5 font-semibold">Este arquivo é de onde?</p>
        <SegmentedControl
          label="Este arquivo é de onde?"
          value={kind}
          options={kindOptions}
          onValueChange={setKind}
        />
      </div>
      <LineReview
        // The kind and the file decide what counts as spending: start over.
        key={`${kind}-${props.statement.entries.length}-${props.statement.entries[0].date}-${props.statement.entries[0].description}`}
        kind={kind}
        {...props}
      />
    </div>
  );
}

const needsReview = ({ categoryId, skipReason }: StatementLine) =>
  categoryId === null || skipReason !== null;

function LineReview({
  finances,
  statement,
  kind,
  onImported,
}: ReviewProps & { kind: StatementKind }) {
  const save = useChangeFinances(importStatement);
  const [initialLines] = useState(() =>
    buildStatementLines(finances, statement.entries, kind),
  );
  const [lines, setLines] = useState(initialLines);
  // Decided once, so a line stays put while the person works on it.
  const [keysToReview] = useState(
    () => new Set(initialLines.filter(needsReview).map(({ key }) => key)),
  );
  const linesToReview = lines.filter(({ key }) => keysToReview.has(key));
  const recognizedLines = lines.filter(({ key }) => !keysToReview.has(key));
  const selectedLines = lines.filter(({ isSelected }) => isSelected);

  function changeLine(
    changedLine: StatementLine,
    changes: Partial<StatementLine>,
  ) {
    setLines((currentLines) =>
      currentLines.map((line) => {
        if (line.key === changedLine.key) return { ...line, ...changes };
        // Choosing once answers for every purchase at the same place.
        const isUnansweredSamePlace =
          changes.categoryId &&
          line.categoryId === null &&
          line.ruleText === changedLine.ruleText;
        return isUnansweredSamePlace
          ? { ...line, categoryId: changes.categoryId! }
          : line;
      }),
    );
  }

  if (lines.length === 0)
    return (
      <p className="rounded-[1.375rem] bg-soft p-5 text-muted">
        Nenhum gasto neste arquivo. Veja se a opção acima está certa: na conta,
        o que sai é negativo; na fatura, é positivo.
      </p>
    );

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <StatusBadge tone="positive">
          {recognizedLines.length} reconhecidos
        </StatusBadge>
        <StatusBadge tone="warning">
          {linesToReview.length} para revisar
        </StatusBadge>
      </div>
      <LineList
        title="Para revisar"
        lines={linesToReview}
        startsOpen
        onChangeLine={changeLine}
      />
      <LineList
        title="Reconhecidos"
        lines={recognizedLines}
        onChangeLine={changeLine}
      />
      <div className="sticky bottom-20 space-y-2 rounded-[1.375rem] border border-line bg-canvas p-3 shadow-lg">
        {save.isError && (
          <ErrorMessage>
            Não deu para salvar. Confira a internet e tente de novo.
          </ErrorMessage>
        )}
        <Button
          variant="accent"
          className="w-full"
          disabled={selectedLines.length === 0 || save.isPending}
          onClick={() =>
            save.mutate(lines, {
              onSuccess: () => onImported(selectedLines.length),
            })
          }
        >
          {save.isPending
            ? "Adicionando…"
            : `Adicionar ${selectedLines.length} ${selectedLines.length === 1 ? "gasto" : "gastos"}`}
        </Button>
        <p className="text-center text-sm text-muted">
          {formatCurrency(sumAmounts(selectedLines))} no total. Sem categoria
          entra em Outros.
        </p>
      </div>
    </>
  );
}

function LineList({
  title,
  lines,
  startsOpen = false,
  onChangeLine,
}: {
  title: string;
  lines: StatementLine[];
  startsOpen?: boolean;
  onChangeLine: (line: StatementLine, changes: Partial<StatementLine>) => void;
}) {
  if (lines.length === 0) return null;
  return (
    <Card>
      <h2 className="text-lg font-extrabold tracking-tight">{title}</h2>
      <ul className="mt-1 divide-y divide-line">
        {lines.map((line) => (
          <StatementLineItem
            key={line.key}
            line={line}
            startsOpen={startsOpen}
            onChange={(changes) => onChangeLine(line, changes)}
          />
        ))}
      </ul>
    </Card>
  );
}
