import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { AppProviders } from "@/components/app-providers";
import { InlineScript } from "@/components/inline-script";
import { APPLY_SAVED_THEME_SCRIPT } from "@/services/theme-service";
import "./globals.css";

const schibstedGrotesk = Schibsted_Grotesk({
  variable: "--font-schibsted-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Folga", template: "%s · Folga" },
  description: "Saiba se vai sobrar antes de gastar.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#04140d" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The inline script sets data-theme before React takes over.
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${schibstedGrotesk.variable} antialiased`}
    >
      <body className="font-sans">
        <InlineScript code={APPLY_SAVED_THEME_SCRIPT} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
