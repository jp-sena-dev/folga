"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { FinancesPage } from "@/components/finances-page";
import { ErrorMessage } from "@/components/feedback-messages";
import { CheckIcon, FileIcon } from "@/components/icons";
import { PageTitle } from "@/components/page-title";
import type { Finances } from "@/types/finances";
import {
  decodeStatement,
  parseStatement,
  type StatementFile,
} from "@/utils/statement-file";
import { StatementReview } from "./statement-review";

export function ImportScreen() {
  return (
    <FinancesPage
      activeTab="expenses"
      backLink={{ href: "/gastos", label: "Gastos" }}
    >
      {(finances) => (
        <>
          <PageTitle description="O arquivo é lido aqui no seu aparelho. Só entram os gastos que você confirmar.">
            Importar extrato
          </PageTitle>
          <Import finances={finances} />
        </>
      )}
    </FinancesPage>
  );
}

function Import({ finances }: { finances: Finances }) {
  const [statement, setStatement] = useState<StatementFile | null>(null);
  const [isUnreadable, setIsUnreadable] = useState(false);
  const [importedCount, setImportedCount] = useState<number | null>(null);

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setImportedCount(null);
    try {
      const newStatement = parseStatement(
        decodeStatement(await file.arrayBuffer()),
      );
      const hasEntries = newStatement.entries.length > 0;
      setStatement(hasEntries ? newStatement : null);
      setIsUnreadable(!hasEntries);
    } catch {
      setStatement(null);
      setIsUnreadable(true);
    }
    // Lets the person pick the same file again.
    input.value = "";
  }

  if (importedCount !== null)
    return (
      <Card className="text-center">
        <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-brand text-on-brand">
          <CheckIcon className="size-6" />
        </span>
        <h2 className="text-xl font-extrabold tracking-tight">
          {importedCount === 1
            ? "1 gasto adicionado"
            : `${importedCount} gastos adicionados`}
        </h2>
        <div className="mt-5 space-y-2">
          <Button asChild variant="accent" className="w-full">
            <Link href="/gastos">Ver os gastos</Link>
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => setImportedCount(null)}
          >
            Importar outro arquivo
          </Button>
        </div>
      </Card>
    );

  return (
    <div className="space-y-4">
      <Button asChild variant={statement ? "secondary" : "accent"}>
        <label className="w-full cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand">
          <FileIcon />
          {statement ? "Trocar arquivo" : "Escolher arquivo"}
          {/* No accept: some phones would not let an OFX file be chosen. */}
          <input type="file" onChange={readFile} className="sr-only" />
        </label>
      </Button>
      {isUnreadable && (
        <ErrorMessage>
          Não deu para ler este arquivo. No app do banco, exporte o extrato ou a
          fatura em OFX ou CSV.
        </ErrorMessage>
      )}
      {statement ? (
        <StatementReview
          finances={finances}
          statement={statement}
          onImported={(count) => {
            setStatement(null);
            setImportedCount(count);
          }}
        />
      ) : (
        <Card tone="soft">
          <h2 className="font-bold">Como conseguir o arquivo</h2>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-muted">
            <li>Abra o extrato ou a fatura no app ou no site do banco.</li>
            <li>Procure por exportar, baixar ou compartilhar.</li>
            <li>Escolha OFX ou CSV. PDF não funciona.</li>
          </ol>
        </Card>
      )}
    </div>
  );
}
