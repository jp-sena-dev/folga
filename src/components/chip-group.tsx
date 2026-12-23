"use client";

import { ToggleGroup } from "radix-ui";
import type { ReactNode } from "react";
import { CheckIcon } from "./icons";

export const chipClassName =
  "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 border-transparent bg-soft px-3.5 text-[0.9375rem] font-semibold";

/** One choice among a few, all visible. */
export function ChipGroup<Value extends string>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: Value;
  options: { value: Value; label: ReactNode }[];
  onValueChange: (value: Value) => void;
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      // Tapping the chosen one again keeps it chosen.
      onValueChange={(newValue) => newValue && onValueChange(newValue as Value)}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={`${chipClassName} data-[state=on]:border-ink data-[state=on]:bg-surface`}
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

/** Several can be on at the same time. */
export function MultipleChipGroup<Value extends string>({
  label,
  values,
  options,
  onValuesChange,
}: {
  label: string;
  values: Value[];
  options: readonly { value: Value; label: string }[];
  onValuesChange: (values: Value[]) => void;
}) {
  return (
    <ToggleGroup.Root
      type="multiple"
      aria-label={label}
      value={values}
      onValueChange={(newValues) => onValuesChange(newValues as Value[])}
      className="flex flex-wrap gap-2"
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className={`${chipClassName} group text-muted data-[state=on]:border-ink data-[state=on]:bg-surface data-[state=on]:text-ink`}
        >
          <CheckIcon className="hidden size-3.5 group-data-[state=on]:block" />
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

/** Two or three views of the same thing, side by side. */
export function SegmentedControl<Value extends string>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: Value;
  options: { value: Value; label: string }[];
  onValueChange: (value: Value) => void;
}) {
  return (
    <ToggleGroup.Root
      type="single"
      aria-label={label}
      value={value}
      onValueChange={(newValue) => newValue && onValueChange(newValue as Value)}
      className="flex rounded-full bg-soft p-1"
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          className="min-h-11 flex-1 cursor-pointer rounded-full px-2 text-[0.9375rem] font-semibold text-muted data-[state=on]:bg-ink data-[state=on]:text-canvas"
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
