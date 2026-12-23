"use client";

import { SegmentedControl } from "@/components/chip-group";
import { BackIcon, ForwardIcon } from "@/components/icons";
import { StepButton } from "@/components/step-button";
import { getYearOfMonth } from "@/utils/dates";
import type { ForecastPeriod } from "@/utils/month-forecast";

const periodOptions = [
  { value: "12", label: "12 meses" },
  { value: "24", label: "24 meses" },
  { value: "year", label: "Por ano" },
] as const;

type PeriodChoice = (typeof periodOptions)[number]["value"];

/** Decides which months the panels below it show. */
export function PeriodControl({
  period,
  currentMonth,
  firstYear,
  lastYear,
  onChange,
}: {
  period: ForecastPeriod;
  currentMonth: string;
  firstYear: number;
  lastYear: number;
  onChange: (period: ForecastPeriod) => void;
}) {
  const choice: PeriodChoice =
    period.kind === "year" ? "year" : period.monthCount === 24 ? "24" : "12";

  function choosePeriod(newChoice: PeriodChoice) {
    onChange(
      newChoice === "year"
        ? { kind: "year", year: getYearOfMonth(currentMonth) }
        : { kind: "next", monthCount: Number(newChoice) },
    );
  }

  return (
    <div>
      <SegmentedControl
        label="Quantos meses mostrar"
        value={choice}
        options={[...periodOptions]}
        onValueChange={choosePeriod}
      />
      {period.kind === "year" && (
        <div className="mt-2 flex items-center">
          <StepButton
            label="Ano anterior"
            isDisabled={period.year <= firstYear}
            onClick={() => onChange({ kind: "year", year: period.year - 1 })}
          >
            <BackIcon />
          </StepButton>
          <p
            aria-live="polite"
            className="flex-1 text-center text-lg font-extrabold"
          >
            {period.year}
          </p>
          <StepButton
            label="Próximo ano"
            isDisabled={period.year >= lastYear}
            onClick={() => onChange({ kind: "year", year: period.year + 1 })}
          >
            <ForwardIcon />
          </StepButton>
        </div>
      )}
    </div>
  );
}
