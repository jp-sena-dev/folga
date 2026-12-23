import {
  useForm,
  type DefaultValues,
  type FieldErrors,
  type FieldValues,
  type Resolver,
  type UseFormProps,
} from "react-hook-form";
import type { z } from "zod";

/** Only the first problem of each field is shown. */
function createZodResolver<Typed extends FieldValues, Checked>(
  schema: z.ZodType<Checked, Typed>,
): Resolver<Typed, unknown, Checked> {
  return (typedValues) => {
    const result = schema.safeParse(typedValues);
    if (result.success) return { values: result.data, errors: {} };
    const errors: Record<string, { type: string; message: string }> = {};
    for (const { path, code, message } of result.error.issues)
      errors[path.join(".")] ??= { type: code, message };
    return { values: {}, errors: errors as FieldErrors<Typed> };
  };
}

/**
 * A React Hook Form checked by a Zod schema: handleSubmit only runs when every
 * field is fine, and gets the values already converted by the schema.
 */
export function useZodForm<Typed extends FieldValues, Checked>(
  schema: z.ZodType<Checked, Typed>,
  {
    defaultValues,
    mode,
  }: { defaultValues: NoInfer<Typed>; mode?: UseFormProps<Typed>["mode"] },
) {
  return useForm<Typed, unknown, Checked>({
    resolver: createZodResolver(schema),
    defaultValues: defaultValues as DefaultValues<Typed>,
    mode,
  });
}
