"use client";

import { Label } from "radix-ui";
import { useState } from "react";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
import { SelectField } from "@/components/select-field";
import { CATEGORY_OPTIONS, getCategoryLabel } from "@/utils/categories";
import { formatCurrency, formatDayAndMonth } from "@/utils/formatting";
import type { StatementLine } from "@/utils/statement-review";

export function StatementLineItem({
  line,
  startsOpen,
  onChange,
}: {
  line: StatementLine;
  /** Closed lines only sum up the answers, to keep long lists short. */
  startsOpen: boolean;
  onChange: (changes: Partial<StatementLine>) => void;
}) {
  const { description, date, amountInCents, skipReason, isSelected } = line;
  const [isOpen, setIsOpen] = useState(startsOpen);
  const summary = [
    formatDayAndMonth(date),
    !isOpen && line.categoryId && getCategoryLabel(line.categoryId),
    !isOpen && line.isFixedBill && "conta fixa",
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <Checkbox
          aria-label={`Adicionar ${description}`}
          checked={isSelected}
          onCheckedChange={(checked) =>
            onChange({ isSelected: checked === true })
          }
        />
        <div className="min-w-0 flex-1 leading-snug">
          <p
            className={`font-semibold wrap-anywhere ${isSelected ? "" : "text-muted"}`}
          >
            {description}
          </p>
          <p className="text-sm text-muted">{summary}</p>
          {skipReason && (
            <p className="mt-0.5 text-sm font-semibold text-warning">
              {skipReason}
            </p>
          )}
        </div>
        <div className="shrink-0 text-right">
          <strong className="block font-bold">
            {formatCurrency(amountInCents)}
          </strong>
          {isSelected && !isOpen && (
            <Button
              variant="text"
              aria-label={`Mudar ${description}`}
              className="-my-1 text-sm!"
              onClick={() => setIsOpen(true)}
            >
              Mudar
            </Button>
          )}
        </div>
      </div>
      {isSelected && isOpen && (
        <div className="mt-2 pl-[2.625rem]">
          <SelectField
            label={`Categoria de ${description}`}
            isLabelHidden
            placeholder="Escolher categoria"
            value={line.categoryId ?? ""}
            options={CATEGORY_OPTIONS}
            onValueChange={(categoryId) => onChange({ categoryId })}
          />
          <div className="flex flex-wrap gap-x-5">
            <Label.Root className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                className="size-6!"
                checked={line.shouldRemember}
                onCheckedChange={(checked) =>
                  onChange({ shouldRemember: checked === true })
                }
              />
              Lembrar
            </Label.Root>
            <Label.Root className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                className="size-6!"
                checked={line.isFixedBill}
                onCheckedChange={(checked) =>
                  onChange({ isFixedBill: checked === true })
                }
              />
              Conta fixa
            </Label.Root>
          </div>
        </div>
      )}
    </li>
  );
}
