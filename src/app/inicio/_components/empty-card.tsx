import Link from "next/link";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { EmptyState } from "@/components/empty-state";

/** Holds the place of a card that has nothing to show yet. */
export function EmptyCard({
  title,
  description,
  link,
}: {
  title: string;
  description: string;
  link?: { href: string; label: string };
}) {
  return (
    <Card>
      <EmptyState isCompact title={title} description={description}>
        {link && (
          <Button asChild variant="secondary" className="w-full">
            <Link href={link.href}>{link.label}</Link>
          </Button>
        )}
      </EmptyState>
    </Card>
  );
}
