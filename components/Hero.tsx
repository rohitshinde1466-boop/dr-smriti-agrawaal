"use client";
import Image from "next/image";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type PointerEvent } from "react";
import { fill } from "@/lib/content";
import { useLanguage } from "./language";
import { Cta, ease, Title, useCalm } from "./motion-kit";

// The edge follows the S of the logo and drifts slowly between three shapes
const shapes = [
  "M34 0C4 20 2 40 20 56C38 72 30 88 8 100L100 100L100 0Z",
  "M28 0C10 16 -2 44 24 60C44 74 24 86 14 100L100 100L100 0Z",
  "M40 0C2 24 8 38 16 54C30 76 38 86 4 100L100 100L100 0Z",
];

const leaves: [string, string, string][] = [
  ["M334 420C346 366 376 346 400 344C404 388 382 420 334 420Z", "#c9700c", "0% 100%"],
  ["M341 372C288 384 238 358 222 314C274 298 330 322 341 372Z", "var(--leaf)", "100% 100%"],
  ["M322 262C332 208 368 182 400 180C404 226 374 262 322 262Z", "var(--leaf)", "0% 100%"],
  ["M303 200C250 198 214 164 208 118C262 120 304 150 303 200Z", "#c9700c", "100% 100%"],
  ["M345 90C292 76 268 40 276 2C324 8 356 46 345 90Z", "var(--leaf)", "95% 100%"],
];

export default function Hero() {
  const { t } = useLanguage();
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const spring = { stiffness: 60, damping: 18 };
  const mx = useSpring(useMotionValue(0), spring), my = useSpring(useMotionValue(0), spring);

  const range = (n: number) => (calm ? [0, 0] : [0, n]);
  const textY = useTransform(p, [0, 1], range(-110));
  const picY = useTransform(p, [0, 1], range(90));
  const picScale = useTransform(p, [0, 1], calm ? [1, 1] : [1, 1.08]);
  const spin = useTransform(p, [0, 1], range(220));
  const drX = useTransform(mx, (v) => v * 14), sprigX = useTransform(mx, (v) => v * -30), sprigY = useTransform(my, (v) => v * -20);

  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || calm) return;
    mx.set(e.clientX / innerWidth - 0.5);
    my.set(e.clientY / innerHeight - 0.5);
  };

  return (
    <section className="hero" ref={ref} onPointerMove={move}>
      <motion.svg className="field" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden
        initial={{ x: "100%" }} animate={{ x: 0 }} transition={{ duration: 1.3, ease }}>
        <defs><linearGradient id="mg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style={{ stopColor: "var(--f1)" }} /><stop offset=".55" style={{ stopColor: "var(--f2)" }} /><stop offset="1" style={{ stopColor: "var(--f3)" }} /></linearGradient></defs>
        <motion.path d={shapes[0]} fill="url(#mg)" animate={visible && !calm ? { d: [...shapes, shapes[0]] } : { d: shapes[0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }} />
      </motion.svg>

      <motion.div className="hero-text" style={{ y: textY }}>
        <Title as="h1" delay={0.25}>{t.heroTitle}</Title>
        <motion.p data-m className="lead" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.9, ease }}>{t.heroLead}</motion.p>
        <motion.div data-m className="actions" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9, ease }}>
          <Cta href="#book">{t.ctaCheck}</Cta>
          <a className="link" href="#fees">{t.ctaFees}</a>
        </motion.div>
        <motion.p data-m className="small" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.15, duration: 0.9 }}>{fill(t.heroNote)}</motion.p>
      </motion.div>

      <motion.div className="hero-pic" style={{ y: picY, scale: picScale }}>
        <motion.svg className="sprig" viewBox="0 0 400 620" aria-hidden style={{ x: sprigX, y: sprigY }}>
          <motion.path d="M205 620C330 520 372 380 318 250C290 182 300 130 344 88" fill="none" style={{ stroke: "var(--leaf)" }} strokeWidth="7" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 1.7, ease: "easeInOut" }} />
          {leaves.map(([d, c, origin], i) => (
            <motion.g key={d} style={{ transformBox: "fill-box", transformOrigin: origin }} initial={{ scale: 0, rotate: -50 }} animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 1 + i * 0.24, type: "spring", stiffness: 120, damping: 11 }}>
              <path className="sway" d={d} style={{ fill: c, transformOrigin: origin, animationDelay: `${i * -1.3}s` }} />
            </motion.g>
          ))}
        </motion.svg>
        <motion.div className="doctor" initial={{ y: 140, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3, duration: 1.25, ease }} data-m>
          <motion.div style={{ x: drX }}>
            <Image src="/dr-smriti-white-coat.png" width={900} height={1606} sizes="(max-width:860px) 84vw, 640px" quality={85} preload alt={t.altHero} />
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div className="seal" aria-hidden initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.5, type: "spring", stiffness: 130, damping: 13 }}>
        <motion.svg viewBox="0 0 200 200" style={{ rotate: spin }}>
          <defs><path id="ring" d="M100 100m-72 0a72 72 0 1 1 144 0a72 72 0 1 1-144 0" /></defs>
          <g className="turn"><text><textPath href="#ring" textLength="440">BALANCE • HEALTH • HAPPINESS • </textPath></text></g>
        </motion.svg>
        <svg className="lotus" viewBox="0 0 84 66"><path d="M42 2C54 18 56 40 42 64C28 40 30 18 42 2ZM2 30C20 30 34 42 38 64C18 64 4 50 2 30ZM82 30C64 30 50 42 46 64C66 64 80 50 82 30Z" fill="#f9b61f" /></svg>
      </motion.div>
    </section>
  );
}
