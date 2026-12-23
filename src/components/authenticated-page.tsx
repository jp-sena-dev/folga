"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { User } from "@/types/user";
import { getPersonColorClassName } from "@/utils/person-color";
import { BrandLogo } from "./brand-logo";
import { Button } from "./button";
import { ErrorMessage, LoadingMessage } from "./feedback-messages";
import { BackIcon } from "./icons";
import { PersonAvatar } from "./person-avatar";
import { SaveFailureNotice, SaveStatusLabel } from "./save-status";
import { TabBar, type TabId } from "./tab-bar";

export type PageLayout = {
  activeTab: TabId;
  backLink?: { href: string; label: string };
};

/** Header and tabs, plus the requirement that someone has signed in. */
export function AuthenticatedPage({
  activeTab,
  backLink,
  children,
}: PageLayout & { children: (user: User) => ReactNode }) {
  const { data: user, isError } = useCurrentUser();
  const router = useRouter();

  useEffect(() => {
    if (user === null) router.replace("/");
  }, [user, router]);

  if (isError)
    return (
      <div className="mx-auto max-w-xl p-5">
        <ErrorMessage>Não deu para carregar. Recarregue a página.</ErrorMessage>
      </div>
    );
  if (!user) return <LoadingMessage />;

  return (
    <div className="mx-auto max-w-xl px-5 pb-32">
      <header className="flex min-h-17 items-center justify-between gap-2">
        <BrandLogo />
        <div className="flex items-center gap-3">
          <SaveStatusLabel />
          <Link
            href="/mais"
            aria-label={`Conta de ${user.name}`}
            className="-mr-1 grid size-11 shrink-0 place-items-center rounded-full"
          >
            <PersonAvatar
              name={user.name}
              colorClassName={getPersonColorClassName(user.email)}
            />
          </Link>
        </div>
      </header>
      <main className="pt-1">
        {backLink && (
          <Button asChild variant="text" className="-ml-1 mb-1">
            <Link href={backLink.href}>
              <BackIcon className="size-[1.125rem]" />
              {backLink.label}
            </Link>
          </Button>
        )}
        {children(user)}
      </main>
      <SaveFailureNotice />
      <TabBar activeTab={activeTab} />
    </div>
  );
}
