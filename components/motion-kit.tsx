"use client";
import { animate, motion, useInView, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import { useLanguage } from "./language";
import { rupees } from "@/lib/practice";

export const ease = [0.2, 0.75, 0.2, 1] as const;

const watch = (query: string) => (cb: () => void) => {
  const m = matchMedia(query);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const useMedia = (query: string) => useSyncExternalStore(watch(query), () => matchMedia(query).matches, () => false);
export const useCalm = () => useMedia("(prefers-reduced-motion: reduce)");

/** Heading whose words rise into place one after another. */
export function Title({ children, as = "h2", className, delay = 0 }: { children: string; as?: "h1" | "h2" | "h3"; className?: string; delay?: number }) {
  const { lang } = useLanguage();
  const Tag = as;
  return (
    <Tag className={className}>
      <span className="sr">{children}</span>
      <motion.span key={lang} aria-hidden className="words" initial="off" whileInView="on" viewport={{ once: true, amount: 0.4 }}
        transition={{ staggerChildren: 0.055, delayChildren: delay }}>
        {children.split(" ").map((w, i) => (
          <span className="word" key={i}>
            <motion.span data-m variants={{ off: { y: "115%", rotate: 5 }, on: { y: 0, rotate: 0, transition: { duration: 0.95, ease } } }}>{w}</motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

export function Reveal({ children, className, delay = 0, y = 44 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div data-m className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.95, delay, ease }}>
      {children}
    </motion.div>
  );
}

/** Price that counts to its new value. The real figure is always in the HTML. */
export function Price({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const first = useRef(true);
  const seen = useInView(ref, { once: true });
  const calm = useCalm();
  useEffect(() => {
    if (!seen || !ref.current) return;
    const from = first.current ? Math.round(value * 0.4) : shown.current;
    first.current = false;
    if (calm) { ref.current.textContent = rupees(value); shown.current = value; return; }
    const run = animate(from, value, {
      duration: 0.9, ease,
      onUpdate: (v) => { shown.current = v; if (ref.current) ref.current.textContent = rupees(Math.round(v / 10) * 10); },
      onComplete: () => { shown.current = value; if (ref.current) ref.current.textContent = rupees(value); },
    });
    return () => run.stop();
  }, [value, seen, calm]);
  return <><span className="sr">{rupees(value)}</span><span ref={ref} aria-hidden suppressHydrationWarning>{rupees(value)}</span></>;
}

/** Button that leans towards the pointer, with a colour that floods in from below. */
export function Cta({ href, children, tone = "navy", onClick }: { href: string; children: ReactNode; tone?: "navy" | "gold"; onClick?: () => void }) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 });
  const move = (e: PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.22);
    y.set((e.clientY - r.top - r.height / 2) * 0.32);
  };
  return (
    <motion.a className={`btn ${tone}`} href={href} onClick={onClick} style={{ x, y }} onPointerMove={move}
      onPointerLeave={() => { x.set(0); y.set(0); }} whileTap={{ scale: 0.96 }}>
      <span>{children}</span>
      <svg viewBox="0 0 24 24" aria-hidden><path d="M4 12h15M13 6l6 6-6 6" /></svg>
    </motion.a>
  );
}
