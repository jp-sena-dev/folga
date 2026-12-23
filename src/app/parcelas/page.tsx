import type { Metadata } from "next";
import { InstallmentsScreen } from "./_components/installments-screen";

export const metadata: Metadata = { title: "Parcelas" };

export default function Page() {
  return <InstallmentsScreen />;
}
