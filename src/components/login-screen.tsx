"use client";

import { useRouter } from "next/navigation";
import { Label } from "radix-ui";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { ErrorMessage, LoadingMessage } from "@/components/feedback-messages";
import { useCurrentUser, useSignOut } from "@/hooks/use-current-user";
import { GoogleSignInButton } from "./google-sign-in-button";

export function LoginScreen({
  headline,
  description,
  redirectTo,
}: {
  headline: string;
  description: string;
  /** Where to go once signed in; without it, the page itself takes over. */
  redirectTo?: string;
}) {
  const { data: user, isPending, isError } = useCurrentUser();
  const signOut = useSignOut();
  const router = useRouter();
  const [keepSignedIn, setKeepSignedIn] = useState(true);

  useEffect(() => {
    if (user && redirectTo) router.replace(redirectTo);
  }, [user, router, redirectTo]);

  // The session could not be read, so offering sign-in would not help.
  if (isError)
    return (
      <main className="mx-auto max-w-xl space-y-4 px-5 pt-16">
        <ErrorMessage>
          Não deu para carregar sua conta. Recarregue a página ou saia e entre
          de novo.
        </ErrorMessage>
        <Button variant="secondary" onClick={() => signOut.mutate()}>
          Sair
        </Button>
      </main>
    );
  if (isPending || user) return <LoadingMessage />;

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col p-5">
      <div className="flex flex-1 flex-col justify-between gap-12 rounded-[1.625rem] bg-brand px-6 py-7 text-on-brand">
        <BrandLogo onBrandColor />
        <div>
          <h1 className="text-[clamp(2.25rem,12vw,3rem)] leading-[1.03] font-extrabold tracking-[-0.03em]">
            {headline}
          </h1>
          <div aria-hidden className="my-4 flex h-4 gap-1">
            {Array.from({ length: 12 }, (_, index) => (
              <span
                key={index}
                className={`flex-1 rounded-[0.3125rem] ${index < 4 ? "bg-on-brand" : "bg-white/45"}`}
              />
            ))}
          </div>
          <p className="text-[1.0625rem]">{description}</p>
        </div>
      </div>
      <div className="pt-5">
        <GoogleSignInButton keepSignedIn={keepSignedIn} />
        <Label.Root className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 font-semibold">
          <Checkbox
            checked={keepSignedIn}
            onCheckedChange={(checked) => setKeepSignedIn(checked === true)}
          />
          Manter conectado
        </Label.Root>
        <p className="mt-1 text-sm text-muted">
          Seus dados ficam só na sua conta.
        </p>
      </div>
    </main>
  );
}
