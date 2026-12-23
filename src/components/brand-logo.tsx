export function BrandLogo({
  onBrandColor = false,
}: {
  onBrandColor?: boolean;
}) {
  return (
    <span className="flex items-center gap-2.5 text-[1.375rem] font-extrabold tracking-tight">
      <span
        aria-hidden
        className={`grid size-[1.875rem] place-items-center rounded-[0.5625rem] ${onBrandColor ? "bg-on-brand" : "bg-brand"}`}
      >
        <span className="size-3 rounded-full bg-[#ffd6e0] ring-[3px] ring-on-brand" />
      </span>
      Folga
    </span>
  );
}
