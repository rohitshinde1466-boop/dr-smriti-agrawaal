"use client";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { languages } from "@/lib/content";
import { useLanguage } from "./language";
import { ease } from "./motion-kit";
import { ThemeButton } from "./Toolbar";

function LanguageSwitch() {
  const { lang, change, t } = useLanguage();
  return (
    <div className="lang" role="group" aria-label={t.langLabel}>
      {languages.map((l) => (
        <button key={l.id} type="button" lang={l.id} aria-pressed={lang === l.id}
          onClick={(e) => l.id !== lang && change(l.id, e.currentTarget)}>
          {lang === l.id && <motion.i layoutId="lang" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span>{l.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function Header() {
  const { t } = useLanguage();
  const { scrollY, scrollYProgress } = useScroll();
  const grow = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const [small, setSmall] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const before = scrollY.getPrevious() ?? 0;
    setSmall(y > 40);
    if (Math.abs(y - before) > 4) setHidden(y > before && y > 500);
  });
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); };
  }, [open]);

  const links = [["#programmes", t.navProgrammes], ["#fees", t.navFees], ["#about", t.navAbout], ["#rights", t.navRights]];
  return (
    <>
      <header className={`top${small ? " small" : ""}${hidden && !open ? " hidden" : ""}${open ? " open" : ""}`}>
        <a className="logo" href="#main" onClick={() => setOpen(false)}>
          <Image src="/logo.png" width={1193} height={735} sizes="180px" quality={90} preload alt="Dr. Smriti Agrawaal. Balance, Health, Happiness" />
        </a>
        <nav aria-label={t.menu}>{links.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
        <LanguageSwitch />
        <ThemeButton className="round head-theme" />
        <a className="top-cta" href="#book">{t.ctaShort}</a>
        <button className="burger" type="button" aria-expanded={open} aria-label={open ? t.close : t.menu} onClick={() => setOpen(!open)}><i /><i /></button>
        <motion.div className="progress" style={{ scaleX: grow }} />
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="sheet" initial={{ clipPath: "circle(0% at 92% 5%)" }} animate={{ clipPath: "circle(150% at 92% 5%)" }}
            exit={{ clipPath: "circle(0% at 92% 5%)" }} transition={{ duration: 0.65, ease }}>
            {[...links, ["#book", t.ctaShort]].map(([h, l], i) => (
              <motion.a key={h} href={h} onClick={() => setOpen(false)} initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease }}>{l}</motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
