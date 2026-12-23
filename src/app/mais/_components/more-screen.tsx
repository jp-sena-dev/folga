"use client";

import Link from "next/link";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { SegmentedControl } from "@/components/chip-group";
import { FinancesPage } from "@/components/finances-page";
import { ErrorMessage } from "@/components/feedback-messages";
import { FileIcon, ForwardIcon, RepeatIcon } from "@/components/icons";
import { PageTitle } from "@/components/page-title";
import { PersonAvatar } from "@/components/person-avatar";
import { useSignOut } from "@/hooks/use-current-user";
import { useSaveThemePreference, useThemePreference } from "@/hooks/use-theme";
import type { ThemePreference } from "@/types/theme";
import type { User } from "@/types/user";
import { getPersonColorClassName } from "@/utils/person-color";
import { IncomesCard } from "./incomes-card";
import { PlanningCard } from "./planning-card";

const themeOptions: { value: ThemePreference; label: string }[] = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "system", label: "Automático" },
];

const links = [
  { href: "/importar", label: "Importar extrato", Icon: FileIcon },
  { href: "/regras", label: "Regras do extrato", Icon: RepeatIcon },
];

export function MoreScreen() {
  return (
    <FinancesPage activeTab="more">
      {(finances, user) => (
        <div className="space-y-4">
          <PageTitle>Mais</PageTitle>
          <IncomesCard incomes={finances.incomes} />
          <PlanningCard finances={finances} />
          <Card asChild>
            <ul className="divide-y divide-line py-2!">
              {links.map(({ href, label, Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex min-h-14 items-center gap-3"
                  >
                    <Icon className="size-[1.375rem]" />
                    <span className="flex-1 font-semibold">{label}</span>
                    <ForwardIcon className="size-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <AccountCard user={user} />
        </div>
      )}
    </FinancesPage>
  );
}

function AccountCard({ user }: { user: User }) {
  const { data: theme = "system" } = useThemePreference();
  const saveTheme = useSaveThemePreference();
  const signOut = useSignOut();
  return (
    <Card>
      <h2 className="mb-3 text-lg font-extrabold tracking-tight">Conta</h2>
      <div className="flex items-center gap-3">
        <PersonAvatar
          name={user.name}
          colorClassName={getPersonColorClassName(user.email)}
        />
        <div className="min-w-0 leading-snug">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
        </div>
      </div>
      <p className="mt-5 mb-1.5 font-semibold">Tema</p>
      <SegmentedControl
        label="Tema"
        value={theme}
        options={themeOptions}
        onValueChange={(newTheme) => saveTheme.mutate(newTheme)}
      />
      {signOut.isError && (
        <div className="mt-4">
          <ErrorMessage>
            Não deu para sair sem perder suas últimas mudanças. Confira a
            internet e tente de novo.
          </ErrorMessage>
        </div>
      )}
      <Button
        variant="secondary"
        className="mt-4 w-full"
        disabled={signOut.isPending}
        onClick={() => signOut.mutate()}
      >
        Sair
      </Button>
    </Card>
  );
}
