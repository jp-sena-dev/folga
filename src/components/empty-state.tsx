import type { ReactNode } from "react";

/** Fills the page when there is nothing to show, and says what to do next. */
export function EmptyState({
  illustration,
  title,
  description,
  children,
}: {
  illustration: ReactNode;
  title: string;
  description: ReactNode;
  /** Optional action. */
  children?: ReactNode;
}) {
  return (
    <section className="flex min-h-[55dvh] flex-col items-center justify-center py-6 text-center">
      {illustration}
      <h2 className="mt-5 text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-xs text-balance text-muted wrap-anywhere">
        {description}
      </p>
      {children && <div className="mt-6 w-full max-w-xs">{children}</div>}
    </section>
  );
}
