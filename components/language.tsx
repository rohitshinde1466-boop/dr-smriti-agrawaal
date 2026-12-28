"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { content, languages, pageTitle, type Content, type Lang } from "@/lib/content";

type Theme = "light" | "dark";
type Value = {
  lang: Lang; t: Content; theme: Theme;
  change: (l: Lang, from: Element) => void;
  switchTheme: (from: Element) => void;
};
const Ctx = createContext<Value | null>(null);

export function useLanguage() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useLanguage needs LanguageProvider");
  return v;
}

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

/** Applies a change to the whole page as a circle opening from the control that was pressed. */
function openFrom(el: Element, update: () => void) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (calm || !document.startViewTransition) return update();
  const r = el.getBoundingClientRect(), root = document.documentElement.style;
  root.setProperty("--vx", `${r.left + r.width / 2}px`);
  root.setProperty("--vy", `${r.top + r.height / 2}px`);
  const view = document.startViewTransition(() => flushSync(update));
  // A second quick press replaces the first animation; the change itself still happens
  view.ready.catch(() => {});
}

export function LanguageProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initial);
  const [theme, setTheme] = useState<Theme>("light");

  const apply = useCallback((l: Lang) => {
    setLang(l);
    document.documentElement.lang = l;
    document.title = pageTitle(l);
    // Keep the address in step, so a refresh or a shared link opens the same language
    window.history.replaceState(null, "", languages.find((x) => x.id === l)!.path + window.location.hash);
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.theme === "dark") setTheme("dark");
    // Someone returning to the plain address gets the language they chose last time
    const saved = read("language");
    if (initial === "en" && (saved === "hi" || saved === "hne")) apply(saved);
  }, [initial, apply]);

  const change = useCallback((l: Lang, from: Element) => { save("language", l); openFrom(from, () => apply(l)); }, [apply]);

  const switchTheme = useCallback((from: Element) => {
    const next: Theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    save("theme", next);
    openFrom(from, () => { document.documentElement.dataset.theme = next; setTheme(next); });
  }, []);

  const value = useMemo(() => ({ lang, theme, t: content[lang], change, switchTheme }), [lang, theme, change, switchTheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
