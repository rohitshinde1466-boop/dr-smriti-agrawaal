"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Content } from "@/lib/content";
import { useLanguage } from "./language";
import { ease, Reveal, Title, useCalm } from "./motion-kit";

const keys = ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r9", "r10", "r11"] as const satisfies readonly (keyof Content)[];

/** Cards you can swipe or drag. The row stretches past either end and springs back. */
export default function Rights() {
  const { t, lang } = useLanguage();
  const calm = useCalm();
  const frame = useRef<HTMLDivElement>(null), row = useRef<HTMLOListElement>(null);
  const [max, setMax] = useState(0);
  const x = useMotionValue(0);
  const done = useTransform(x, [0, -Math.max(max, 1)], [0, 1], { clamp: true });
  // Past the ends the cards lean, so the stretch is felt as well as seen
  const lean = useTransform(x, [-max - 160, -max, 0, 160], calm ? [0, 0, 0, 0] : [5, 0, 0, -5]);

  useEffect(() => {
    const measure = () => row.current && frame.current && setMax(Math.max(0, row.current.scrollWidth - frame.current.clientWidth));
    const ro = new ResizeObserver(measure);
    if (row.current) ro.observe(row.current);
    if (frame.current) ro.observe(frame.current);
    return () => ro.disconnect();
  }, [lang]);

  const settle = (to: number) => animate(x, Math.max(-max, Math.min(0, to)), { type: "spring", stiffness: 170, damping: 24 });
  const slide = (d: 1 | -1) => {
    const now = x.get();
    if ((d > 0 && now <= -max + 2) || (d < 0 && now >= -2)) {
      if (!calm) animate(x, [now, now - d * 70, now], { duration: 0.6, ease });
      return;
    }
    const card = (row.current?.children[0] as HTMLElement | undefined)?.offsetWidth ?? 340;
    settle(now - d * (card + 18) * Math.max(1, Math.floor((frame.current?.clientWidth ?? 0) / (card + 18)) - 1));
  };

  // Sideways trackpad movement, with growing resistance beyond the ends
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let timer = 0;
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = x.get(), over = now > 0 ? now : now < -max ? -max - now : 0;
      x.stop();
      x.set(now - e.deltaX * Math.max(0.05, over ? 0.3 - over / 400 : 1));
      clearTimeout(timer);
      timer = window.setTimeout(() => settle(x.get()), 120);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { el.removeEventListener("wheel", wheel); clearTimeout(timer); };
  });

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    slide(e.key === "ArrowRight" ? 1 : -1);
  };

  return (
    <section className="rights" id="rights">
      <div className="rights-head">
        <div><Title>{t.rightsTitle}</Title><Reveal><p className="lead">{t.rightsLead}</p></Reveal></div>
        <div className="arrows">
          <button type="button" aria-label={t.prevCard} onClick={() => slide(-1)}><svg viewBox="0 0 24 24" aria-hidden><path d="M20 12H5M11 6l-6 6 6 6" /></svg></button>
          <button type="button" aria-label={t.nextCard} onClick={() => slide(1)}><svg viewBox="0 0 24 24" aria-hidden><path d="M4 12h15M13 6l6 6-6 6" /></svg></button>
        </div>
      </div>
      <div className="frame" ref={frame}>
        <motion.ol ref={row} tabIndex={0} aria-label={t.rightsTitle} onKeyDown={onKey} style={{ x }} drag="x" dragConstraints={{ left: -max, right: 0 }} dragElastic={0.24} dragTransition={{ bounceStiffness: 260, bounceDamping: 26 }}>
          {keys.map((k, i) => (
            <motion.li key={k} data-m style={{ skewX: lean }} initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: Math.min(i, 4) * 0.07, ease }}>
              <span aria-hidden>{i + 1}</span><p>{t[k]}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
      <div className="track"><motion.i style={{ scaleX: done }} /></div>
    </section>
  );
}
