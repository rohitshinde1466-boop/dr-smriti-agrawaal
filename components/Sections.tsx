"use client";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { fill } from "@/lib/content";
import { fees, practice, rates, rupees } from "@/lib/practice";
import { useLanguage } from "./language";
import { Cta, ease, Reveal, Title, useCalm } from "./motion-kit";

const tags = { en: "English", hi: "हिंदी", hne: "छत्तीसगढ़ी", mr: "मराठी" } as const;

export function Fees() {
  const { t, lang } = useLanguage();
  const [y, m, d] = practice.ratesUpdated.split("-").map(Number);
  // Chhattisgarhi has no calendar data in browsers; Hindi month names are the ones used
  const date = new Intl.DateTimeFormat(lang === "en" ? "en-IN" : "hi-IN-u-nu-latn", { day: "numeric", month: "long", year: "numeric" }).format(new Date(y, m - 1, d));
  return (
    <section className="band fees" id="fees">
      <div className="split-head"><Title>{t.feesTitle}</Title><Reveal><p className="lead">{t.feesLead}</p></Reveal></div>
      <ul className="rates">
        {rates.map((r, i) => (
          <motion.li key={r.id} data-m initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, delay: i * 0.05, ease }}>
            <div>
              <strong>{r.names[lang]}</strong>
              <dl>{(Object.keys(tags) as (keyof typeof tags)[]).filter((k) => k !== lang).map((k) => <div key={k}><dt>{tags[k]}</dt><dd lang={k}>{r.names[k]}</dd></div>)}</dl>
            </div>
            <p><b>{rupees(fees[r.id])}</b>{r.was && <s>{rupees(r.was)}</s>}</p>
          </motion.li>
        ))}
      </ul>
      <Reveal><ul className="promises"><li>{t.bill1}</li><li>{t.bill2}</li><li>{t.updated} <time dateTime={practice.ratesUpdated}>{date}</time></li></ul></Reveal>
    </section>
  );
}

/** Practice details. Blanks show while developing and are left out of the live site. */
function Facts({ rows }: { rows: [string, string | null][] }) {
  const { t } = useLanguage();
  const shown = rows.filter(([, v]) => v || process.env.NODE_ENV === "development");
  if (!shown.length) return null;
  return <dl className="facts">{shown.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? "" : "todo"}>{v ?? t.quiz.todo}</dd></div>)}</dl>;
}

/** Shows a shimmering outline until the photo has arrived, then dissolves into it. */
function Portrait({ alt }: { alt: string }) {
  const [ready, setReady] = useState(false);
  return (
    <span className={`portrait${ready ? " ready" : ""}`}>
      <svg viewBox="0 0 900 1563" aria-hidden><path d="M430 24C300 24 250 150 236 300C214 470 60 470 40 700C20 860 20 900 120 1000V1563H800V1000C880 900 890 860 850 700C800 500 690 500 660 330C640 150 590 24 430 24Z" /></svg>
      <Image data-m src="/dr-smriti-stethoscope.png" width={900} height={1563} sizes="(max-width:860px) 84vw, 560px" quality={85} alt={alt} onLoad={() => setReady(true)} />
    </span>
  );
}

export function About() {
  const { t } = useLanguage();
  const calm = useCalm();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const sun = useTransform(p, [0, 0.45], calm ? [1, 1] : [0.35, 1]);
  const y = useTransform(p, [0, 0.6], calm ? [0, 0] : [130, 0]);
  return (
    <section className="about" id="about" ref={ref}>
      <div className="about-pic">
        <motion.i style={{ scale: sun, x: "-50%" }} />
        <motion.div style={{ y, x: "-50%" }}><Portrait alt={t.altAbout} /></motion.div>
      </div>
      <div className="about-text">
        <Title>{t.aboutTitle}</Title>
        <Reveal><p className="lead">{t.about1}</p></Reveal>
        <Reveal delay={0.08}><p>{t.about2}</p></Reveal>
        <Reveal delay={0.14}><Facts rows={[[t.fQual, practice.qualification]]} /></Reveal>
      </div>
    </section>
  );
}

export function Faq() {
  const { t } = useLanguage();
  const [open, setOpen] = useState<number | null>(0);
  const items = [[t.q1, t.a1], [t.q2, t.a2], [t.q3, t.a3], [t.q4, t.a4]];
  return (
    <section className="band faq">
      <Title>{t.faqTitle}</Title>
      <div>
        {items.map(([q, a], i) => (
          <Reveal key={i} delay={i * 0.05}>
            <div className={`qa${open === i ? " on" : ""}`}>
              <h3><button type="button" aria-expanded={open === i} aria-controls={`a${i}`} onClick={() => setOpen(open === i ? null : i)}>{q}<i aria-hidden /></button></h3>
              <div id={`a${i}`} className="answer" inert={open !== i}><p>{a}</p></div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer>
      <div className="end"><Title>{t.endTitle}</Title><Reveal><Cta href="#book" tone="gold">{fill(t.stickyCta)}</Cta></Reveal></div>
      <div className="foot">
        <Image className="foot-logo" src="/logo.png" width={1193} height={735} sizes="380px" quality={90} alt="Dr. Smriti Agrawaal. Balance, Health, Happiness" />
        <Facts rows={[[t.cMode, t.cModeV], [t.cHours, practice.hours], [t.cPhone, practice.phoneDisplay], [t.cEmail, practice.email]]} />
        <div className="legal"><p>{t.legal1}</p><p>{t.legal2}</p><p>© 2026 Dr. Smriti Agrawaal</p></div>
      </div>
    </footer>
  );
}
