import type { NextConfig } from "next";
import { practice } from "./lib/practice";

const missing = Object.entries(practice).filter(([, v]) => v === null).map(([k]) => k);
if (missing.length) console.warn(`\n  Before launch, fill in lib/practice.ts: ${missing.join(", ")}\n`);

const config: NextConfig = { reactStrictMode: true, images: { qualities: [75, 85, 90] }, turbopack: { root: __dirname } };
export default config;
