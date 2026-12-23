"use client";

import type { ReactNode } from "react";
import { isMissingPermissionError, useFinances } from "@/hooks/use-finances";
import type { Finances } from "@/types/finances";
import type { User } from "@/types/user";
import { AuthenticatedPage, type PageLayout } from "./authenticated-page";
import { Button } from "./button";
import { ErrorMessage, LoadingMessage } from "./feedback-messages";

type FinancesContent = (finances: Finances, user: User) => ReactNode;

/** A page that needs the person's data. */
export function FinancesPage({
  children,
  ...layout
}: PageLayout & { children: FinancesContent }) {
  return (
    <AuthenticatedPage {...layout}>
      {(user) => <FinancesLoader user={user}>{children}</FinancesLoader>}
    </AuthenticatedPage>
  );
}

function FinancesLoader({
  user,
  children,
}: {
  user: User;
  children: FinancesContent;
}) {
  const { data: finances, error, isError, isFetching, refetch } = useFinances();
  if (finances) return children(finances, user);
  if (isError && !isFetching)
    return (
      <div className="space-y-4">
        <ErrorMessage>
          {isMissingPermissionError(error)
            ? "Você entrou, mas o Firebase não liberou seus dados: falta publicar as regras do Folga no Firestore."
            : "Não deu para carregar seus dados. Confira a internet e tente de novo."}
        </ErrorMessage>
        <Button variant="secondary" onClick={() => refetch()}>
          Tentar de novo
        </Button>
      </div>
    );
  return <LoadingMessage />;
}
