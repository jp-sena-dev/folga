"use client";

import { Button } from "@/components/button";
import { ErrorMessage } from "@/components/feedback-messages";
import {
  isUnauthorizedDomainError,
  useSignInWithGoogle,
} from "@/hooks/use-current-user";

export function GoogleSignInButton({
  keepSignedIn,
}: {
  keepSignedIn: boolean;
}) {
  const signIn = useSignInWithGoogle();
  return (
    <div className="space-y-3">
      <Button
        disabled={signIn.isPending}
        onClick={() => signIn.mutate(keepSignedIn)}
        className="w-full"
      >
        {signIn.isPending ? "Entrando…" : "Entrar com Google"}
      </Button>
      {signIn.isError && (
        <ErrorMessage>
          {isUnauthorizedDomainError(signIn.error)
            ? "Este endereço ainda não está autorizado no Firebase. Inclua ele em Authentication, Settings, Authorized domains."
            : "Não deu para entrar. Veja se o navegador bloqueou a janela do Google e tente de novo."}
        </ErrorMessage>
      )}
    </div>
  );
}
