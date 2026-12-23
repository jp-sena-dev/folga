import type { Metadata } from "next";
import { SimulatorScreen } from "./_components/simulator-screen";

export const metadata: Metadata = { title: "Simular" };

export default function Page() {
  return <SimulatorScreen />;
}
