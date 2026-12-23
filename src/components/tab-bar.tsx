import Link from "next/link";
import {
  CardIcon,
  HomeIcon,
  ListIcon,
  MoreIcon,
  CalculatorIcon,
} from "./icons";

const tabs = [
  { id: "home", href: "/inicio", label: "Início", Icon: HomeIcon },
  { id: "expenses", href: "/gastos", label: "Gastos", Icon: ListIcon },
  { id: "simulator", href: "/simular", label: "Simular", Icon: CalculatorIcon },
  { id: "installments", href: "/parcelas", label: "Parcelas", Icon: CardIcon },
  { id: "more", href: "/mais", label: "Mais", Icon: MoreIcon },
] as const;

export type TabId = (typeof tabs)[number]["id"];

export function TabBar({ activeTab }: { activeTab: TabId }) {
  return (
    <nav
      aria-label="Seções"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-canvas"
    >
      <ul className="mx-auto flex max-w-xl px-1 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
        {tabs.map(({ id, href, label, Icon }) => (
          <li key={id} className="flex-1">
            <Link
              href={href}
              aria-current={id === activeTab ? "page" : undefined}
              className="group flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-[0.8125rem] text-muted aria-[current=page]:font-bold aria-[current=page]:text-ink"
            >
              <span
                className={`grid h-[1.875rem] w-11 place-items-center rounded-full ${
                  // The question the app exists to answer always stands out.
                  id === "simulator"
                    ? "bg-brand text-on-brand"
                    : "group-aria-[current=page]:bg-brand-soft"
                }`}
              >
                <Icon className="size-[1.4375rem]" />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
