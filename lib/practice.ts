/* ------------------------------------------------------------------
   PRACTICE SETTINGS: the only file to edit for day-to-day changes.

   Fill in every `null` before the site goes live. Empty lines are hidden
   from visitors on the live site, and `npm run build` lists what is missing.
   Copy numbers exactly from the certificates.
------------------------------------------------------------------- */
export const practice = {
  whatsapp: "917987277587", // country code + number, digits only
  phoneDisplay: "+91 79872 77587",

  qualification: "BAMS",
  hours: null as string | null,
  email: "drsmritiagrawaal1@gmail.com" as string | null,

  ratesUpdated: "2026-12-29", // change whenever a fee changes
};

/** Fees in rupees. Every price on the site is read from here. */
export const fees = { consult: 200, weight1: 1200, weight3: 3000, weight3Regular: 3600, pcos3: 7000 };

export type PlanId = "consult" | "weight1" | "weight3" | "pcos3";

/** The rate list shows every language at once. Marathi stays here because the Maharashtra bill names it. */
export const rates: { id: PlanId; was?: number; names: Record<"en" | "hi" | "hne" | "mr", string> }[] = [
  { id: "consult", names: { en: "Online consultation", hi: "ऑनलाइन परामर्श", hne: "ऑनलाइन परामर्श", mr: "ऑनलाइन सल्लामसलत" } },
  { id: "weight1", names: { en: "Weight loss and obesity management, 1 month", hi: "वज़न घटाना और मोटापा प्रबंधन, 1 महीना", hne: "वजन घटाना अउ मोटापा प्रबंधन, 1 महिना", mr: "वजन कमी करणे व लठ्ठपणा व्यवस्थापन, 1 महिना" } },
  { id: "weight3", was: fees.weight3Regular, names: { en: "Weight loss and obesity management, 3 months", hi: "वज़न घटाना और मोटापा प्रबंधन, 3 महीने", hne: "वजन घटाना अउ मोटापा प्रबंधन, 3 महिना", mr: "वजन कमी करणे व लठ्ठपणा व्यवस्थापन, 3 महिने" } },
  { id: "pcos3", names: { en: "PCOS / PCOD management, 3 months", hi: "PCOS / PCOD प्रबंधन, 3 महीने", hne: "PCOS / PCOD प्रबंधन, 3 महिना", mr: "PCOS / PCOD व्यवस्थापन, 3 महिने" } },
];

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
