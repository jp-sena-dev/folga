import type { ReactNode } from "react";

/**
 * Says that there is nothing to show yet and what to do next. Fills the page,
 * or a part of it when compact.
 */
export function EmptyState({
  illustration,
  isCompact = false,
  title,
  description,
  children,
}: {
  illustration?: ReactNode;
  isCompact?: boolean;
  title: string;
  description: ReactNode;
  /** Optional action. */
  children?: ReactNode;
}) {
  return (
    <section
      className={`flex flex-col items-center justify-center text-center ${isCompact ? "py-3" : "min-h-[55dvh] py-6"}`}
    >
      {illustration}
      <h2
        className={`font-extrabold tracking-tight ${isCompact ? "text-lg" : "mt-5 text-2xl"}`}
      >
        {title}
      </h2>
      <p className="mt-1.5 max-w-xs text-balance text-muted wrap-anywhere">
        {description}
      </p>
      {children && (
        <div
          className={`w-full max-w-xs space-y-2 ${isCompact ? "mt-4" : "mt-6"}`}
        >
          {children}
        </div>
      )}
    </section>
  );
}
