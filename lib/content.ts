import en from "./locales/en.json";
import hi from "./locales/hi.json";
import hne from "./locales/hne.json";
import { fees } from "./practice";

export type Lang = "en" | "hi" | "hne";
export type Content = typeof en;

// Typed against English, so a missing translation fails the build
export const content: Record<Lang, Content> = { en, hi, hne };

export const languages: { id: Lang; label: string; path: string }[] = [
  { id: "en", label: "English", path: "/" },
  { id: "hi", label: "हिंदी", path: "/hi" },
  { id: "hne", label: "छत्तीसगढ़ी", path: "/hne" },
];

export const pageTitle = (l: Lang) => `${l === "en" ? "Dr. Smriti Agrawaal" : "डॉ. स्मृति अग्रवाल"} | ${content[l].heroTitle}`;

const values: Record<string, string> = {
  consult: fees.consult.toLocaleString("en-IN"),
  save: (fees.weight3Regular - fees.weight3).toLocaleString("en-IN"),
};

/** Puts prices and counters into text such as "Consultation ₹{consult}". */
export const fill = (s: string, extra: Record<string, string | number> = {}) =>
  s.replace(/\{(\w+)\}/g, (m, k) => String(extra[k] ?? values[k] ?? m));
