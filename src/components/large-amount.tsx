import { formatCurrency } from "@/utils/formatting";

const CHARACTER_WIDTH_IN_EM = 0.56;

/** Large amount that shrinks instead of overflowing its container. */
export function LargeAmount({
  amountInCents,
  maxSizeInRem,
}: {
  amountInCents: number;
  maxSizeInRem: number;
}) {
  const text = formatCurrency(amountInCents);
  const fittingSize = 100 / (text.length * CHARACTER_WIDTH_IN_EM);
  return (
    <span className="@container block">
      <span
        className="block leading-[1.1] font-extrabold tracking-[-0.03em] whitespace-nowrap"
        style={{ fontSize: `min(${maxSizeInRem}rem, ${fittingSize}cqw)` }}
      >
        {text}
      </span>
    </span>
  );
}
