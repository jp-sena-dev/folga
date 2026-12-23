import { Avatar } from "radix-ui";

/** Decorative: always shown next to, or labelled with, the person's name. */
export function PersonAvatar({
  name,
  colorClassName,
}: {
  name: string;
  colorClassName: string;
}) {
  return (
    <Avatar.Root
      aria-hidden
      className={`grid size-9 shrink-0 place-items-center rounded-full text-[0.9375rem] font-extrabold text-on-person ${colorClassName}`}
    >
      <Avatar.Fallback>{name.trim()[0]?.toUpperCase() ?? "?"}</Avatar.Fallback>
    </Avatar.Root>
  );
}
