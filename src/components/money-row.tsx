import type { ReactNode } from "react";
import { formatCurrency } from "@/utils/formatting";

/** Icon, name, detail and amount; opens something when onOpen is given. */
export function MoneyRow({
  icon,
  title,
  detail,
  isLate = false,
  amountInCents,
  onOpen,
}: {
  icon?: ReactNode;
  title: string;
  detail?: ReactNode;
  isLate?: boolean;
  amountInCents: number;
  onOpen?: () => void;
}) {
  const content = (
    <>
      {icon}
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block font-semibold break-words">{title}</span>
        {detail && (
          <span
            className={`block text-sm break-words ${isLate ? "font-semibold text-danger" : "text-muted"}`}
          >
            {detail}
          </span>
        )}
      </span>
      <strong className="shrink-0 font-bold">
        {formatCurrency(amountInCents)}
      </strong>
    </>
  );
  const className =
    "flex min-h-14 w-full min-w-0 flex-1 items-center gap-3 py-2 text-left";
  return onOpen ? (
    <button
      type="button"
      onClick={onOpen}
      className={`${className} cursor-pointer rounded-xl hover:opacity-75`}
    >
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
