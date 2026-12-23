import type { Metadata } from "next";
import { HomeScreen } from "./_components/home-screen";

export const metadata: Metadata = { title: "Início" };

export default function Page() {
  return <HomeScreen />;
}
