"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState, type PointerEvent } from "react";
import { fill } from "@/lib/content";
import { fees, rupees } from "@/lib/practice";
import type { Quiz } from "@/lib/quiz";
import { useLanguage } from "./language";
import { Cta, ease, Price, Reveal, Title } from "./motion-kit";

const glow = (e: PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--gx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--gy", `${e.clientY - r.top}px`);
};

export default function Programmes({ quiz }: { quiz: Quiz }) {
  const { t } = useLanguage();
  const [months, setMonths] = useState<1 | 3>(3);
  return (
    <section className="band programmes" id="programmes">
      <Title>{t.progTitle}</Title>
      <div className="pair">
        <Reveal className="slot">
          <article className="prog weight" onPointerMove={glow}>
            <h3>{t.wTitle}</h3>
            <p>{t.wText}</p>
            <div className="term" role="group">
              {([1, 3] as const).map((m) => (
                <button key={m} type="button" aria-pressed={months === m} onClick={() => setMonths(m)}>
                  {months === m && <motion.i layoutId="term" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                  <span>{m === 1 ? t.m1 : t.m3}</span>
                </button>
              ))}
            </div>
            <div className="price"><b><Price value={months === 3 ? fees.weight3 : fees.weight1} /></b>
              <AnimatePresence initial={false}>
                {months === 3 && (
                  <motion.small initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.35, ease }}>
                    <s>{rupees(fees.weight3Regular)}</s><em>{fill(t.save)}</em>
                  </motion.small>
                )}
              </AnimatePresence>
            </div>
            <Cta href="#book" onClick={() => quiz.begin("weight")}>{t.wCta}</Cta>
          </article>
        </Reveal>
        <Reveal className="slot" delay={0.12}>
          <article className="prog pcos" onPointerMove={glow}>
            <motion.svg className="vine" viewBox="0 0 300 420" aria-hidden initial="off" whileInView="on" viewport={{ once: true, amount: 0.4 }}>
              <motion.path d="M20 420C150 380 250 300 210 190C186 120 220 60 290 20" fill="none" stroke="#f9b61f" strokeWidth="3" variants={{ off: { pathLength: 0 }, on: { pathLength: 1, transition: { duration: 2, ease: "easeInOut" } } }} />
              {["M214 214C260 206 292 170 296 124C248 128 214 166 214 214Z", "M196 300C150 300 112 274 100 232C148 224 188 254 196 300Z", "M206 128C166 118 140 86 140 46C182 52 210 86 206 128Z"].map((d, i) => (
                <motion.path key={d} d={d} fill="#f9b61f" variants={{ off: { scale: 0, opacity: 0 }, on: { scale: 1, opacity: 1, transition: { delay: 0.8 + i * 0.25, type: "spring", stiffness: 110, damping: 12 } } }} />
              ))}
            </motion.svg>
            <h3>{t.pTitle}</h3>
            <p>{t.pText}</p>
            <div className="price"><span>{t.m3}</span><b><Price value={fees.pcos3} /></b><small>{t.pFull}</small></div>
            <Cta href="#book" tone="gold" onClick={() => quiz.begin("pcos")}>{t.pCta}</Cta>
          </article>
        </Reveal>
      </div>
      <Reveal><p className="honest">{t.honest}</p></Reveal>
    </section>
  );
}
