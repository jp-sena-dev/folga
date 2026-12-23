"use client";

/** Runs while the browser parses the server HTML, before the first paint. */
export function InlineScript({ code }: { code: string }) {
  return (
    <script
      // React warns about executable scripts rendered in the browser.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: code }}
    />
  );
}
