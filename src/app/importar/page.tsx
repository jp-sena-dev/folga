import type { Metadata } from "next";
import { ImportScreen } from "./_components/import-screen";

export const metadata: Metadata = { title: "Importar extrato" };

export default function Page() {
  return <ImportScreen />;
}
