"use client";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { useLanguage } from "./language";
import { Title, useCalm } from "./motion-kit";

/** One dish: flies in from outside the plate while the reader scrolls through [from, to]. */
function Dish({ p, from, to, x, y, turn = 0, calm, children }: { p: MotionValue<number>; from: number; to: number; x: number; y: number; turn?: number; calm: boolean; children: ReactNode }) {
  const r = [from, to];
  const dx = useTransform(p, r, calm ? [0, 0] : [x, 0]);
  const dy = useTransform(p, r, calm ? [0, 0] : [y, 0]);
  const rotate = useTransform(p, r, calm ? [0, 0] : [turn, 0]);
  const scale = useTransform(p, r, calm ? [1, 1] : [1.5, 1]);
  const opacity = useTransform(p, [from, from + (to - from) * 0.4], calm ? [1, 1] : [0, 1]);
  return <motion.g data-m style={{ x: dx, y: dy, rotate, scale, opacity }}>{children}</motion.g>;
}

function Bowl({ cx, cy, food, shade, children }: { cx: number; cy: number; food: string; shade: string; children?: ReactNode }) {
  return (
    <>
      <circle cx={cx + 6} cy={cy + 8} r="62" fill="#a9650f" opacity=".55" />
      <circle cx={cx} cy={cy} r="62" fill="url(#cup)" /><circle cx={cx} cy={cy} r="53" fill={food} />
      <path d={`M${cx - 50.5} ${cy - 16}a53 53 0 0 1 101 0c-26-12-75-12-101 0Z`} fill={shade} />
      {children}
    </>
  );
}

export default function Thali() {
  const { t } = useLanguage();
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(p, "change", (v) => setActive(v < 0.36 ? 0 : v < 0.66 ? 1 : 2));

  const plate = useTransform(p, [0, 0.16], calm ? [1, 1] : [0.62, 1]);
  const turn = useTransform(p, [0, 0.82], calm ? [0, 0] : [-75, 0]);
  const labels = useTransform(p, [0.8, 0.9], calm ? [1, 1] : [0, 1]);
  const line = useTransform(p, [0.02, 0.95], [0, 1]);
  const steps = [[t.no1, t.no1t], [t.no2, t.no2t], [t.no3, t.no3t]];

  return (
    <section className={`thali-scene${calm ? " calm" : ""}`} ref={ref}>
      <div className="thali-pin">
        <div className="thali-text">
          <Title>{t.thaliTitle}</Title>
          <p className="lead">{t.thaliLead}</p>
          <ul>
            <motion.li className="rail" aria-hidden style={{ scaleY: line }} />
            {steps.map(([a, b], i) => <li key={i} className={calm || i === active ? "on" : ""}><b>{a}</b><div><span>{b}</span></div></li>)}
          </ul>
        </div>
        <figure>
          <motion.svg className="thali" viewBox="0 0 560 560" role="img" aria-label={t.thaliAlt} style={{ scale: plate }}>
            <defs>
              <radialGradient id="brass" cx=".35" cy=".3" r=".85"><stop offset="0" stopColor="#ffdf87" /><stop offset=".6" stopColor="#f0ac2c" /><stop offset="1" stopColor="#c97a12" /></radialGradient>
              <linearGradient id="cup" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0c2" /><stop offset="1" stopColor="#b96c0c" /></linearGradient>
              <radialGradient id="roti" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#f8e2b4" /><stop offset="1" stopColor="#d9a662" /></radialGradient>
            </defs>
            <ellipse cx="294" cy="304" rx="250" ry="246" fill="#001a47" />
            <circle cx="280" cy="280" r="250" fill="url(#cup)" /><circle cx="280" cy="280" r="240" fill="url(#brass)" />
            <circle cx="280" cy="280" r="212" fill="none" stroke="#c07510" strokeWidth="2" /><circle cx="280" cy="280" r="209" fill="none" stroke="#ffe7a6" strokeWidth="2" />
            <motion.g style={{ rotate: turn, transformBox: "view-box", transformOrigin: "280px 280px" }}>
              <Dish p={p} calm={calm} from={0.1} to={0.24} x={-360} y={120} turn={-200}>
                <circle cx="196" cy="352" r="92" fill="#a9650f" opacity=".55" /><circle cx="184" cy="338" r="90" fill="#c99152" /><circle cx="190" cy="332" r="90" fill="url(#roti)" />
                <g fill="#a86a30" opacity=".6"><ellipse cx="160" cy="292" rx="13" ry="8" /><ellipse cx="222" cy="284" rx="9" ry="6" /><ellipse cx="136" cy="350" rx="9" ry="12" /><ellipse cx="232" cy="376" rx="14" ry="9" /><ellipse cx="180" cy="392" rx="10" ry="6" /></g>
              </Dish>
              <Dish p={p} calm={calm} from={0.24} to={0.37} x={-320} y={-260} turn={120}><Bowl cx={146} cy={180} food="#e8930f" shade="#b96c0c" /></Dish>
              <Dish p={p} calm={calm} from={0.37} to={0.5} x={40} y={-380} turn={-140}>
                <Bowl cx={280} cy={126} food="#4f7f35" shade="#345a20"><g fill="#7fae52"><circle cx="250" cy="154" r="8" /><circle cx="312" cy="152" r="8" /><circle cx="282" cy="164" r="7" /></g></Bowl>
              </Dish>
              <Dish p={p} calm={calm} from={0.5} to={0.62} x={340} y={-240} turn={140}><Bowl cx={414} cy={180} food="#fffdf6" shade="#dccfae" /></Dish>
              <Dish p={p} calm={calm} from={0.62} to={0.74} x={360} y={160} turn={90}>
                <path d="M302 372C306 316 356 290 402 308C446 326 456 380 424 412C392 442 338 440 316 418C304 406 300 390 302 372Z" fill="#a9650f" opacity=".55" /><path d="M296 360C300 304 350 278 396 296C440 314 450 368 418 400C386 430 332 428 310 406C298 394 294 378 296 360Z" fill="#fffaf0" /><path d="M310 406C340 420 390 412 412 372C420 352 418 330 410 306C444 330 446 372 418 400C386 430 332 428 310 406Z" fill="#e9dcc0" />
                <g fill="#d8c79f"><rect x="336" y="322" width="16" height="5" rx="2.5" transform="rotate(20 336 322)" /><rect x="376" y="316" width="16" height="5" rx="2.5" transform="rotate(-30 376 316)" /><rect x="326" y="386" width="16" height="5" rx="2.5" transform="rotate(-15 326 386)" /><rect x="372" y="390" width="16" height="5" rx="2.5" transform="rotate(24 372 390)" /></g>
              </Dish>
              <Dish p={p} calm={calm} from={0.72} to={0.82} x={0} y={320}>
                <g stroke="#3f7a2c" strokeWidth="4"><circle cx="252" cy="456" r="22" fill="#d9ecb6" /><circle cx="286" cy="462" r="22" fill="#d9ecb6" /></g><circle cx="320" cy="454" r="21" fill="#d8492b" /><circle cx="320" cy="454" r="14" fill="#ee7a55" />
              </Dish>
            </motion.g>
            <motion.g data-m className="tl" textAnchor="middle" style={{ opacity: labels }}>
              <text x="146" y="192">{t.dal}</text><text className="w" x="280" y="136">{t.sabzi}</text><text x="414" y="194">{t.dahi}</text>
              <text x="190" y="342">{t.rotiL}</text><text x="362" y="366">{t.rice}</text>
            </motion.g>
          </motion.svg>
          <figcaption>{t.thaliCap}</figcaption>
        </figure>
      </div>
    </section>
  );
}
