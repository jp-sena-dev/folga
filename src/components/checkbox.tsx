import { Checkbox as RadixCheckbox } from "radix-ui";
import type { ComponentProps } from "react";
import { CheckIcon } from "./icons";

export function Checkbox({
  className = "",
  ...checkboxProps
}: Omit<ComponentProps<typeof RadixCheckbox.Root>, "children">) {
  return (
    <RadixCheckbox.Root
      className={`grid size-[1.875rem] shrink-0 cursor-pointer place-items-center rounded-[0.5625rem] border-2 border-outline bg-surface text-on-brand data-[state=checked]:border-brand data-[state=checked]:bg-brand ${className}`}
      {...checkboxProps}
    >
      <RadixCheckbox.Indicator>
        <CheckIcon className="size-[1.125rem]" />
      </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
  );
}
