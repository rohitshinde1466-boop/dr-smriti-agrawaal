"use client";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ease, useCalm } from "./motion-kit";

const buzz = (ms: number) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };

/** Leaves and petals in the logo's colours, thrown from a point. `shot` changes each time it fires. */
export function Particles({ shot }: { shot: { id: number; x: number; y: number } | null }) {
  const calm = useCalm();
  if (!shot || calm) return null;
  return (
    <div className="burst" key={shot.id} style={{ left: shot.x, top: shot.y }} aria-hidden>
      {Array.from({ length: 30 }, (_, i) => {
        const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.2, far = 130 + ((i * 53) % 170);
        const x = Math.cos(angle) * far, y = Math.sin(angle) * far - 90;
        return (
          <motion.svg key={i} viewBox="0 0 20 30" initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
            animate={{ x: [0, x, x * 1.15], y: [0, y, y + 230], scale: [0, 0.7 + (i % 4) * 0.25, 0.4], rotate: i % 2 ? 420 : -380, opacity: [1, 1, 0] }}
            transition={{ duration: 1.5 + (i % 5) * 0.14, times: [0, 0.38, 1], ease: ["easeOut", "easeIn"] }}>
            <path d="M10 0C19 9 19 21 10 30C1 21 1 9 10 0Z" fill={["#002663", "#da871d", "#ffffff", "#2d62bd"][i % 4]} />
          </motion.svg>
        );
      })}
    </div>
  );
}

/**
 * Press and hold to confirm. The window opens on release, because phones only allow
 * a new window at that moment. Keyboard and screen-reader users confirm with one press.
 */
export function HoldButton({ label, ready: readyLabel, allow, onCharged, onConfirm }: { label: string; ready: string; allow: () => boolean; onCharged: (el: HTMLElement) => void; onConfirm: () => void }) {
  const charge = useMotionValue(0);
  const width = useTransform(charge, (v) => `inset(0 ${100 - v * 100}% 0 0)`);
  const press = useTransform(charge, [0, 1], [1, 0.965]);
  const [ready, setReady] = useState(false);
  const full = useRef(false);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  useEffect(() => () => run.current?.stop(), []);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !allow()) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    buzz(12);
    run.current?.stop();
    run.current = animate(charge, 1, { duration: 0.9 * (1 - charge.get()), ease: "linear", onComplete: () => { full.current = true; setReady(true); buzz(45); onCharged(el); } });
  };
  const up = () => {
    run.current?.stop();
    if (full.current) { full.current = false; setReady(false); onConfirm(); return; }
    run.current = animate(charge, 0, { type: "spring", stiffness: 300, damping: 24 });
  };
  const cancel = () => { full.current = false; setReady(false); run.current?.stop(); run.current = animate(charge, 0, { duration: 0.3 }); };
  const key = (e: KeyboardEvent) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); if (allow()) onConfirm(); } };

  const face = (
    <>
      <svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" opacity=".3" /><motion.circle cx="24" cy="24" r="20" style={{ pathLength: charge }} /><path d="M16.500 32l1-3.600a9 9 0 1 1 3.300 3z" /></svg>
      <span>{ready ? readyLabel : label}</span>
    </>
  );
  return (
    <motion.button type="button" className="hold" style={{ scale: press }} aria-label={label} onPointerDown={down} onPointerUp={up} onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()} onKeyDown={key} onClick={(e) => { if (e.detail === 0 && allow()) onConfirm(); }}>
      <span className="face" aria-hidden>{face}</span>
      <motion.span className="face flood" aria-hidden style={{ clipPath: width }}>{face}</motion.span>
    </motion.button>
  );
}

/** Row that slides left to uncover its action. The pencil does the same with one tap. */
export function SwipeRow({ label, value, action, onAction }: { label: string; value: string; action: string; onAction: () => void }) {
  const x = useMotionValue(0);
  const reveal = useTransform(x, [-110, -20], [1, 0]);
  const scale = useTransform(x, [-110, -30], [1, 0.6]);
  return (
    <li className="swipe">
      <motion.button type="button" className="behind" tabIndex={-1} aria-hidden style={{ opacity: reveal, scale }} onClick={onAction}>{action}</motion.button>
      <motion.div className="front" style={{ x }} drag="x" dragConstraints={{ left: -110, right: 0 }} dragElastic={{ left: 0.25, right: 0.06 }} dragMomentum={false}
        onDragEnd={(_, i) => { if (i.offset.x < -190) return onAction(); animate(x, x.get() < -55 ? -110 : 0, { type: "spring", stiffness: 420, damping: 32 }); }}>
        <span>{label}</span><b>{value}</b>
        <button type="button" aria-label={`${action}: ${label}`} onClick={onAction}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 19l1-4L16.500 4.500l3 3L9 18z" /></svg></button>
      </motion.div>
    </li>
  );
}

/** Text field that answers back: floating label, a tick when it is good, a shake when it is not. */
export function Field({ id, label, value, complete, bad, onChange }: { id: string; label: string; value: string; complete: string; bad: number; onChange: (v: string) => void }) {
  const good = value.trim().length > 1, wrong = bad > 0 && !good;
  return (
    <motion.label key={wrong ? `x${bad}` : "ok"} className={`input${good ? " good" : ""}${wrong ? " wrong" : ""}`} htmlFor={id} animate={wrong ? { x: [0, -10, 9, -6, 4, 0] } : {}} transition={{ duration: 0.45 }}>
      <input id={id} value={value} placeholder=" " maxLength={60} autoComplete={complete} aria-invalid={wrong} onChange={(e) => onChange(e.target.value)} />
      <span>{label}</span>
      <svg viewBox="0 0 24 24" aria-hidden><motion.path d="M5 13l5 5 9-11" initial={false} animate={{ pathLength: good ? 1 : 0, opacity: good ? 1 : 0 }} transition={{ duration: 0.35, ease }} /></svg>
    </motion.label>
  );
}
