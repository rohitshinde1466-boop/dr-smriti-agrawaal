"use client";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { fill } from "@/lib/content";
import { useLanguage } from "./language";

/** Sun that turns into a crescent moon. */
export function ThemeButton({ className = "round" }: { className?: string }) {
  const { t, theme, switchTheme } = useLanguage();
  const dark = theme === "dark";
  return (
    <button type="button" className={className} aria-label={dark ? t.themeLight : t.themeDark} title={dark ? t.themeLight : t.themeDark} onClick={(e) => switchTheme(e.currentTarget)}>
      <svg viewBox="0 0 24 24" aria-hidden className={`sun${dark ? " moon" : ""}`}>
        <mask id={`bite-${className.length}`}><rect width="24" height="24" fill="#fff" /><circle className="bite" cx="24" cy="4" r="6" fill="#000" /></mask>
        <circle className="disc" cx="12" cy="12" r="5" mask={`url(#bite-${className.length})`} />
        <path className="rays" d="M12 1.5v3M12 19.5v3M1.5 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M4.600 19.400l2.100-2.100M17.300 6.700l2.100-2.100" />
      </svg>
    </button>
  );
}

export type ToolbarMode = "off" | "quiet" | "full";

/** Floating toolbar: progress and back to top, fees, theme, booking. Shrinks beside the questions. */
export function Toolbar({ mode }: { mode: ToolbarMode }) {
  const { t } = useLanguage();
  const { scrollYProgress } = useScroll();
  const spring = { type: "spring", stiffness: 320, damping: 30 } as const;
  return (
    <AnimatePresence>
      {mode !== "off" && (
        <div className={`dock ${mode}`}>
          <motion.div layout className="toolbar" role="toolbar" aria-label={t.menu} style={{ borderRadius: 40 }}
            initial={{ y: 120, scale: 0.8 }} animate={{ y: 0, scale: 1 }} exit={{ y: 120, scale: 0.8 }} transition={spring}>
            <motion.a layout="position" className="round" href="#main" aria-label={t.toTop} title={t.toTop}>
              <svg viewBox="0 0 48 48" aria-hidden className="ring"><circle cx="24" cy="24" r="21" /><motion.circle cx="24" cy="24" r="21" style={{ pathLength: scrollYProgress }} /></svg>
              <svg viewBox="0 0 24 24" aria-hidden className="up"><path d="M12 18V6M7 11l5-5 5 5" /></svg>
            </motion.a>
            <motion.a layout="position" className="round" href="#fees" aria-label={t.navFees} title={t.navFees}><b aria-hidden>₹</b></motion.a>
            <motion.div layout="position"><ThemeButton /></motion.div>
            <AnimatePresence mode="popLayout" initial={false}>
              {mode === "full" && (
                <motion.a layout="position" key="book" className="tool-book" href="#book" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring}>{fill(t.stickyCta)}</motion.a>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
