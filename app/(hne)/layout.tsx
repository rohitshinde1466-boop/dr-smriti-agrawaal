import type { ReactNode } from "react";
import "../globals.css";
import { metadataFor, themeScript, viewport } from "@/lib/site-metadata";

export { viewport };
export const metadata = metadataFor("hne");

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="hne" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
