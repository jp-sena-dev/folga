"use client";

import { Dialog, Form } from "radix-ui";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "./button";
import { ErrorMessage } from "./feedback-messages";
import { CloseIcon } from "./icons";

export type FieldErrors = Partial<Record<string, string>>;

/** The part of a mutation the sheet needs to know about. */
type MutationState = { isPending: boolean; isError: boolean };

/** Slides over the page with a form. Mount it to open, unmount it to close. */
export function EditSheet({
  title,
  submitLabel = "Salvar",
  errors,
  saving,
  removal,
  onSave,
  onClose,
  children,
}: {
  title: string;
  submitLabel?: string;
  /** By field name; saving waits until there are none. */
  errors: FieldErrors;
  saving: MutationState;
  /** Only for items that already exist. */
  removal?: MutationState & {
    label: string;
    description: string;
    onRemove: () => void;
  };
  onSave: () => void;
  onClose: () => void;
  /** Errors only show up after the first attempt to save. */
  children: (visibleErrors: FieldErrors) => ReactNode;
}) {
  const [showsErrors, setShowsErrors] = useState(false);
  const isBusy = saving.isPending || Boolean(removal?.isPending);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;
    const [firstInvalidField] = Object.keys(errors).filter(
      (name) => errors[name],
    );
    if (!firstInvalidField) return onSave();
    setShowsErrors(true);
    const control = event.currentTarget.elements.namedItem(firstInvalidField);
    if (control instanceof HTMLElement) control.focus();
  }

  return (
    <Dialog.Root open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-[1.625rem] bg-canvas px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] outline-none"
          // Editing starts by looking; only new items open the keyboard.
          onOpenAutoFocus={(event) => {
            if (!removal) return;
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }}
        >
          <Form.Root noValidate onSubmit={handleSubmit}>
            {/* The close button comes last so the first field gets the focus. */}
            <div className="mb-3 flex min-h-11 items-center pr-12">
              <Dialog.Title className="min-w-0 text-[1.375rem] font-extrabold tracking-tight break-words">
                {title}
              </Dialog.Title>
            </div>
            <div className="space-y-4">
              {children(showsErrors ? errors : {})}
              {(saving.isError || removal?.isError) && (
                <ErrorMessage>
                  Não deu para salvar. Confira a internet e tente de novo.
                </ErrorMessage>
              )}
              <Button
                type="submit"
                variant="accent"
                disabled={isBusy}
                className="w-full"
              >
                {saving.isPending ? "Salvando…" : submitLabel}
              </Button>
              {removal && <RemovalButton removal={removal} isBusy={isBusy} />}
            </div>
          </Form.Root>
          <Dialog.Close
            aria-label="Fechar"
            className="absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-soft"
          >
            <CloseIcon />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Asks once more before removing. */
function RemovalButton({
  removal,
  isBusy,
}: {
  removal: { label: string; description: string; onRemove: () => void };
  isBusy: boolean;
}) {
  const [isConfirming, setIsConfirming] = useState(false);
  if (!isConfirming)
    return (
      <Button
        variant="text"
        className="w-full text-danger!"
        onClick={() => setIsConfirming(true)}
      >
        {removal.label}
      </Button>
    );
  return (
    <div className="rounded-[1.125rem] bg-danger-soft p-4">
      <p role="alert" className="mb-3 font-semibold">
        {removal.description}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => setIsConfirming(false)}>
          Manter
        </Button>
        <Button variant="danger" disabled={isBusy} onClick={removal.onRemove}>
          Remover
        </Button>
      </div>
    </div>
  );
}
