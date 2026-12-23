import type { Metadata } from "next";
import { RulesScreen } from "./_components/rules-screen";

export const metadata: Metadata = { title: "Regras" };

export default function Page() {
  return <RulesScreen />;
}
