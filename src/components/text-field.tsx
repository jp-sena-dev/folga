import { Form } from "radix-ui";
import type { ChangeEvent, ClipboardEvent, ComponentProps } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import {
  formatAmountForInput,
  formatTypedAmount,
  parseCurrencyToCents,
} from "@/utils/formatting";

const countDigits = (text: string) => text.replace(/\D/g, "").length;

/** Without this, editing the middle would send the caret to the end. */
function rewriteKeepingCaret(input: HTMLInputElement, newText: string) {
  const caret = input.selectionStart ?? input.value.length;
  const digitsAfterCaret = countDigits(input.value.slice(caret));
  let newCaret = newText.length;
  while (
    newCaret > 0 &&
    countDigits(newText.slice(newCaret)) < digitsAfterCaret
  )
    newCaret--;
  // Before a separator, or erasing would only remove what comes right back.
  while (/\D/.test(newText.charAt(newCaret - 1))) newCaret--;
  input.value = newText;
  input.setSelectionRange(newCaret, newCaret);
}

type TextFieldProps<Values extends FieldValues, CheckedValues> = Omit<
  ComponentProps<"input">,
  "name" | "value" | "defaultValue" | "onChange" | "onPaste" | "ref"
> & {
  /** From useZodForm; the field keeps its text and its error there. */
  control: Control<Values, unknown, CheckedValues>;
  name: FieldPath<Values>;
  label: string;
  hint?: string;
  /** Shown inside the field, before the value. */
  prefix?: string;
  /** Shown inside the field, after the value. */
  suffix?: string;
  /** Rewrites the text while the person types. */
  formatText?: (text: string) => string;
  /** Replaces the whole text on paste; null pastes as usual. */
  formatPastedText?: (text: string) => string | null;
  /** Fields whose check depends on this one. */
  dependentFields?: FieldPath<Values>[];
  /** Runs after the form has the new text. */
  onTextChange?: () => void;
};

/** Only works inside a Radix Form. */
export function TextField<Values extends FieldValues, CheckedValues>({
  control,
  name,
  label,
  hint,
  prefix,
  suffix,
  formatText,
  formatPastedText,
  dependentFields,
  onTextChange,
  ...inputProps
}: TextFieldProps<Values, CheckedValues>) {
  const {
    field: { ref, value, onBlur, onChange },
    fieldState,
  } = useController({
    control,
    name,
    rules: { deps: dependentFields },
  });
  const errorMessage = fieldState.error?.message;

  function changeText(text: string) {
    onChange(text);
    onTextChange?.();
  }

  function handleChange({
    currentTarget: input,
  }: ChangeEvent<HTMLInputElement>) {
    if (formatText) rewriteKeepingCaret(input, formatText(input.value));
    changeText(input.value);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    const text = formatPastedText?.(event.clipboardData.getData("text"));
    if (!text) return;
    event.preventDefault();
    changeText(text);
  }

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
          ref={ref}
          value={value}
          onBlur={onBlur}
          onChange={handleChange}
          onPaste={handlePaste}
          className={`min-h-13 w-full rounded-[0.875rem] border-[1.5px] border-outline bg-surface text-base aria-invalid:border-danger ${prefix ? "pl-11" : "pl-3.5"} ${suffix ? "pr-10" : "pr-3.5"}`}
        />
        {suffix && (
          <span className="absolute inset-y-0 right-3.5 flex items-center text-muted">
            {suffix}
          </span>
        )}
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

/** A pasted "1500" means R$ 1.500, not R$ 15. */
function formatPastedAmount(text: string) {
  const amountInCents = parseCurrencyToCents(text);
  return amountInCents === null ? null : formatAmountForInput(amountInCents);
}

/** Writes the separators by itself: only digits have to be typed. */
export function AmountField<Values extends FieldValues, CheckedValues>(
  props: Omit<
    TextFieldProps<Values, CheckedValues>,
    "prefix" | "inputMode" | "formatText" | "formatPastedText"
  >,
) {
  return (
    <TextField
      prefix="R$"
      inputMode="numeric"
      placeholder="0,00"
      autoComplete="off"
      {...props}
      formatText={formatTypedAmount}
      formatPastedText={formatPastedAmount}
    />
  );
}
