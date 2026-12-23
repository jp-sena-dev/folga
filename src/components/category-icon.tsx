import type { CategoryId } from "@/utils/categories";
import {
  BagIcon,
  BookIcon,
  BusIcon,
  CardIcon,
  CartIcon,
  DotsIcon,
  ForkIcon,
  GrowthIcon,
  HeartIcon,
  HouseIcon,
  PlayIcon,
  TicketIcon,
} from "./icons";

const toneClassNames = {
  green: "bg-brand-soft text-brand-ink",
  pink: "bg-pink text-pink-ink",
  amber: "bg-warning-soft text-warning",
  blue: "bg-blue-soft text-blue",
  neutral: "bg-soft text-muted",
};

const categoryLooks = {
  groceries: { Icon: CartIcon, tone: "green" },
  "eating-out": { Icon: ForkIcon, tone: "pink" },
  transport: { Icon: BusIcon, tone: "blue" },
  home: { Icon: HouseIcon, tone: "green" },
  health: { Icon: HeartIcon, tone: "pink" },
  leisure: { Icon: TicketIcon, tone: "amber" },
  streaming: { Icon: PlayIcon, tone: "pink" },
  shopping: { Icon: BagIcon, tone: "amber" },
  education: { Icon: BookIcon, tone: "blue" },
  investments: { Icon: GrowthIcon, tone: "green" },
  other: { Icon: DotsIcon, tone: "neutral" },
} as const satisfies Record<
  CategoryId,
  { Icon: typeof CartIcon; tone: keyof typeof toneClassNames }
>;

export const getCategoryIcon = (categoryId: CategoryId) =>
  (categoryLooks[categoryId] ?? categoryLooks.other).Icon;

/** null stands for installments, which have no category. */
export function CategoryIcon({
  categoryId,
}: {
  categoryId: CategoryId | null;
}) {
  const { Icon, tone } = categoryId
    ? (categoryLooks[categoryId] ?? categoryLooks.other)
    : { Icon: CardIcon, tone: "amber" as const };
  return (
    <span
      aria-hidden
      className={`grid size-9 shrink-0 place-items-center rounded-xl ${toneClassNames[tone]}`}
    >
      <Icon className="size-[1.1875rem]" />
    </span>
  );
}
