import type { ReactNode } from "react";

const toneClassNames = {
  positive: "bg-brand-soft text-ink",
  warning: "bg-warning-soft text-warning",
  negative: "bg-danger-soft text-danger",
  neutral: "bg-soft text-muted",
};

export type StatusBadgeTone = keyof typeof toneClassNames;

export function StatusBadge({
  tone,
  children,
}: {
  tone: StatusBadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-bold ${toneClassNames[tone]}`}
    >
      {children}
    </span>
  );
}
