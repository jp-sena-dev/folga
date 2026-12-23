import type { ReactNode } from "react";

export function PageTitle({
  description,
  children,
}: {
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mb-4 min-w-0">
      <h1 className="text-[2.125rem] leading-[1.1] font-extrabold tracking-tight break-words">
        {children}
      </h1>
      {description && (
        <p className="mt-1 break-words text-muted">{description}</p>
      )}
    </div>
  );
}
