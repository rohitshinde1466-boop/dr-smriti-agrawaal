"use client";
import Lenis from "lenis";
import { motion, MotionConfig, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/content";
import { useQuiz } from "@/lib/quiz";
import Booking from "./Booking";
import Header from "./Header";
import Hero from "./Hero";
import { LanguageProvider, useLanguage } from "./language";
import Programmes from "./Programmes";
import { About, Faq, Fees, Footer } from "./Sections";
import Rights from "./Rights";
import Statement from "./Statement";
import Thali from "./Thali";
import { Toolbar, type ToolbarMode } from "./Toolbar";

/** Rubber-band at the very top and bottom for mouse and trackpad. Phones already do this themselves. */
function useElasticEdges() {
  const pull = useMotionValue(0);
  const y = useSpring(pull, { stiffness: 260, damping: 26 });
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      if (!(end && e.deltaY > 0) && !(scrollY <= 0 && e.deltaY < 0)) return;
      const now = pull.get(), room = 1 - Math.abs(now) / 96;
      pull.set(Math.max(-96, Math.min(96, now - e.deltaY * 0.22 * room)));
      clearTimeout(timer);
      timer = window.setTimeout(() => pull.set(0), 110);
    };
    addEventListener("wheel", wheel, { passive: true });
    return () => { removeEventListener("wheel", wheel); clearTimeout(timer); };
  }, [pull]);
  return y;
}

function Page() {
  const { t } = useLanguage();
  const quiz = useQuiz();
  const y = useElasticEdges();
  const [mode, setMode] = useState<ToolbarMode>("off");

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11 });
    return () => lenis.destroy();
  }, []);

  // The toolbar stays out of the first screen and the footer, and drops its booking button beside the questions
  useEffect(() => {
    const seen = new Set<string>();
    const watch = new IntersectionObserver((es) => {
      es.forEach((e) => { const k = e.target.id || e.target.tagName + e.target.className; if (e.isIntersecting) seen.add(k); else seen.delete(k); });
      setMode(seen.size === 0 ? "full" : seen.size === 1 && seen.has("book") ? "quiet" : "off");
    }, { rootMargin: "-12% 0px" });
    document.querySelectorAll(".hero, #book, footer").forEach((e) => watch.observe(e));
    return () => watch.disconnect();
  }, []);

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <noscript><style>{"[data-m]{opacity:1!important;transform:none!important}"}</style></noscript>
      <Header />
      <motion.div className="page" style={{ y }}>
        <main id="main">
          <Hero /><Statement /><Programmes quiz={quiz} /><Thali /><Booking quiz={quiz} /><Fees /><About /><Rights /><Faq />
        </main>
        <Footer />
      </motion.div>
      <Toolbar mode={mode} />
    </>
  );
}

export default function Site({ initialLang }: { initialLang: Lang }) {
  return <MotionConfig reducedMotion="user"><LanguageProvider initial={initialLang}><Page /></LanguageProvider></MotionConfig>;
}
