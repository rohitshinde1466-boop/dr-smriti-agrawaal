import type { ReactNode } from "react";
import "../globals.css";
import { metadataFor, themeScript, viewport } from "@/lib/site-metadata";

export { viewport };
export const metadata = metadataFor("hi");

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="hi" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
