"use client";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { useLanguage } from "./language";
import { useCalm } from "./motion-kit";

function Word({ p, from, to, children }: { p: MotionValue<number>; from: number; to: number; children: string }) {
  const opacity = useTransform(p, [from, to], [0.16, 1]);
  return <motion.span data-m style={{ opacity }}>{children} </motion.span>;
}

export default function Statement() {
  const { t } = useLanguage();
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.6", "end 0.75"] });
  const curve = useTransform(enter, [0, 0.35, 1], calm ? [100, 100, 100] : [100, -90, 100]);
  const d = useTransform(curve, (c) => `M0 101L0 100Q50 ${c} 100 100L100 101Z`);
  const words = t.statement.split(" ");
  return (
    <section className="statement" ref={ref}>
      <svg className="curve" viewBox="0 0 100 101" preserveAspectRatio="none" aria-hidden><motion.path d={d} fill="#f9b61f" /></svg>
      <p>
        {calm ? t.statement : words.map((w, i) => <Word key={i} p={p} from={(i / words.length) * 0.9} to={((i + 1.5) / words.length) * 0.9}>{w}</Word>)}
      </p>
    </section>
  );
}
