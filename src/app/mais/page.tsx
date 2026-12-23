import type { Metadata } from "next";
import { MoreScreen } from "./_components/more-screen";

export const metadata: Metadata = { title: "Mais" };

export default function Page() {
  return <MoreScreen />;
}
