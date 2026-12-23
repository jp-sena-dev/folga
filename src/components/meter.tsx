import { Progress } from "radix-ui";

const toneClassNames = {
  brand: "bg-brand",
  warning: "bg-amber",
  danger: "bg-danger-fill",
  blue: "bg-blue",
};

export function Meter({
  label,
  ratio,
  tone = "brand",
}: {
  label: string;
  /** 0 to 1; anything above fills the bar. */
  ratio: number;
  tone?: keyof typeof toneClassNames;
}) {
  const percentage = Math.min(100, Math.max(0, Math.round(ratio * 100)));
  return (
    <Progress.Root
      value={percentage}
      aria-label={label}
      className="mt-2 h-3 overflow-hidden rounded-full bg-line"
    >
      <Progress.Indicator
        className={`h-full rounded-full ${toneClassNames[tone]}`}
        style={{ width: `${percentage}%` }}
      />
    </Progress.Root>
  );
}
