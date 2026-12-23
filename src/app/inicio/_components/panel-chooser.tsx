"use client";

import { Collapsible } from "radix-ui";
import { Button } from "@/components/button";
import { MultipleChipGroup } from "@/components/chip-group";
import { useSaveHiddenPanels } from "@/hooks/use-home-view";
import { HOME_PANELS, type HomePanelId } from "@/services/home-view-service";

/** Turns each panel of the detailed view on or off. */
export function PanelChooser({
  visiblePanels,
}: {
  visiblePanels: HomePanelId[];
}) {
  const saveHiddenPanels = useSaveHiddenPanels();
  return (
    <Collapsible.Root>
      <div className="flex items-center justify-between gap-3 pt-2">
        <h2 className="text-xl font-extrabold tracking-tight">Painéis</h2>
        <Collapsible.Trigger asChild>
          <Button variant="secondary" className="px-4!">
            Escolher painéis
          </Button>
        </Collapsible.Trigger>
      </div>
      <Collapsible.Content className="mt-3">
        <MultipleChipGroup
          label="Painéis que aparecem"
          values={visiblePanels}
          options={HOME_PANELS}
          onValuesChange={(chosenPanels) =>
            saveHiddenPanels.mutate(
              HOME_PANELS.map(({ value }) => value).filter(
                (panel) => !chosenPanels.includes(panel),
              ),
            )
          }
        />
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
