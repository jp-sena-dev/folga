import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "./button";
import { Card } from "./card";

export function LoadingMessage() {
  return (
    <p role="status" className="py-20 text-center text-muted">
      Carregando…
    </p>
  );
}

export function ErrorMessage({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-danger">
      {children}
    </p>
  );
}

export function UnavailablePageNotice({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="mt-4 text-center">
      <h1 className="text-xl font-extrabold">{title}</h1>
      <p className="mt-1 mb-5 text-muted">{description}</p>
      <Button asChild>
        <Link href="/">Ir para o início</Link>
      </Button>
    </Card>
  );
}
