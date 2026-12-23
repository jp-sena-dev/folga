"use client";

import { Dialog, Form } from "radix-ui";
import { useState, type FormEventHandler, type ReactNode } from "react";
import { Button } from "./button";
import { CloseIcon } from "./icons";

/** Slides over the page with a form. Mount it to open, unmount it to close. */
export function EditSheet({
  title,
  submitLabel = "Salvar",
  removal,
  onSubmit,
  onClose,
  children,
}: {
  title: string;
  submitLabel?: string;
  /** Only for items that already exist. */
  removal?: {
    label: string;
    description: string;
    onRemove: () => void;
  };
  /** From React Hook Form's handleSubmit, which checks the fields first. */
  onSubmit: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  children: ReactNode;
}) {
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
          <Form.Root noValidate onSubmit={onSubmit}>
            {/* The close button comes last so the first field gets the focus. */}
            <div className="mb-3 flex min-h-11 items-center pr-12">
              <Dialog.Title className="min-w-0 text-[1.375rem] font-extrabold tracking-tight break-words">
                {title}
              </Dialog.Title>
            </div>
            <div className="space-y-4">
              {children}
              <Button type="submit" variant="accent" className="w-full">
                {submitLabel}
              </Button>
              {removal && <RemovalButton removal={removal} />}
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
}: {
  removal: { label: string; description: string; onRemove: () => void };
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
        <Button variant="danger" onClick={removal.onRemove}>
          Remover
        </Button>
      </div>
    </div>
  );
}
