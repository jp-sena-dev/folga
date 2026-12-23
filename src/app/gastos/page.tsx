import type { Metadata } from "next";
import { ExpensesScreen } from "./_components/expenses-screen";

export const metadata: Metadata = { title: "Gastos" };

export default function Page() {
  return <ExpensesScreen />;
}
