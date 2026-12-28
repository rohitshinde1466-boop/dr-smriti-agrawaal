import type { Metadata, Viewport } from "next";
import { content, fill, pageTitle, type Lang } from "./content";

export const viewport: Viewport = { themeColor: "#fcf9f2", width: "device-width", initialScale: 1 };

export function metadataFor(lang: Lang): Metadata {
  const t = content[lang];
  const title = pageTitle(lang);
  const description = `${fill(t.heroLead)} ${fill(t.heroNote)}`;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100"),
    title, description,
    alternates: { canonical: lang === "en" ? "/" : `/${lang}`, languages: { en: "/", hi: "/hi" } },
    openGraph: { title, description, images: ["/share.png"], type: "website" },
    icons: { icon: "/favicon.png", apple: "/favicon.png" },
  };
}

/** Runs before first paint so a returning visitor's night theme does not flash white. */
export const themeScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch{}`;
