import { Form } from "radix-ui";
import type { ComponentProps } from "react";

/** Only works inside a Radix Form. */
export function TextField({
  name,
  label,
  hint,
  prefix,
  errorMessage,
  onValueChange,
  ...inputProps
}: Omit<ComponentProps<"input">, "name"> & {
  name: string;
  label: string;
  hint?: string;
  /** Shown inside the field, before the value. */
  prefix?: string;
  errorMessage?: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Form.Field name={name} serverInvalid={Boolean(errorMessage)}>
      <Form.Label className="mb-1.5 block font-semibold">{label}</Form.Label>
      <span className="relative block">
        {prefix && (
          <span className="absolute inset-y-0 left-3.5 flex items-center text-muted">
            {prefix}
          </span>
        )}
        <Form.Control
          {...inputProps}
          onChange={(event) => onValueChange(event.target.value)}
          className={`min-h-13 w-full rounded-[0.875rem] border-[1.5px] border-outline bg-surface pr-3.5 text-base aria-invalid:border-danger ${prefix ? "pl-11" : "pl-3.5"}`}
        />
      </span>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      {errorMessage && (
        <Form.Message className="mt-1 block text-sm text-danger">
          {errorMessage}
        </Form.Message>
      )}
    </Form.Field>
  );
}

export function AmountField(
  props: Omit<ComponentProps<typeof TextField>, "prefix" | "inputMode">,
) {
  return (
    <TextField prefix="R$" inputMode="decimal" placeholder="0,00" {...props} />
  );
}
