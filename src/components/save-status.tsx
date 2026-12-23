"use client";

import { sendPendingChanges, useSaveStatus } from "@/hooks/use-save-status";
import { Button } from "./button";

const statusLabels = {
  idle: "",
  saving: "Salvando…",
  saved: "Salvo",
  failed: "Não salvo",
};

/** A discreet word in the header, as changes are sent in the background. */
export function SaveStatusLabel() {
  const status = useSaveStatus();
  return (
    <span
      role="status"
      className={`text-sm ${status === "failed" ? "font-semibold text-danger" : "text-muted"}`}
    >
      {statusLabels[status]}
    </span>
  );
}

/** Stays above the tabs until the changes are saved, below everything else. */
export function SaveFailureNotice() {
  if (useSaveStatus() !== "failed") return null;
  return (
    <>
      {/* Room to scroll the end of the page out from under the notice. */}
      <div aria-hidden className="h-32" />
      <div className="fixed inset-x-0 bottom-20 z-30 mx-auto w-full max-w-xl px-5 py-3">
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[1.125rem] bg-ink py-2.5 pr-2.5 pl-4.5 text-canvas shadow-lg"
        >
          <p className="min-w-40 flex-1 leading-snug">
            Não deu para salvar as últimas mudanças. Confira a internet.
          </p>
          <Button variant="accent" onClick={sendPendingChanges}>
            Tentar de novo
          </Button>
        </div>
      </div>
    </>
  );
}
