import type { ReactNode } from "react";

/** Round button with an arrow, to go to the previous or next month or year. */
export function StepButton({
  label,
  isDisabled = false,
  onClick,
  children,
}: {
  label: string;
  isDisabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={isDisabled}
      onClick={onClick}
      className="grid size-11 cursor-pointer place-items-center rounded-full hover:bg-soft disabled:cursor-default disabled:opacity-30"
    >
      {children}
    </button>
  );
}
