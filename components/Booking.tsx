"use client";
import Image from "next/image";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { fill } from "@/lib/content";
import { fees, rupees, type PlanId } from "@/lib/practice";
import { answerText, isMany, messageRows, ORDER, plansFor, whatsappUrl, type Question, type Quiz } from "@/lib/quiz";
import { Field, HoldButton, Particles, SwipeRow } from "./feedback";
import { useLanguage } from "./language";
import { ease, Reveal, Title } from "./motion-kit";

const isQuestion = (s: string): s is Question => (ORDER as readonly string[]).includes(s);

/** The WhatsApp message as it stands. Lines not answered yet are shown as skeletons that resolve into text. */
function Chat({ quiz }: { quiz: Quiz }) {
  const { t } = useLanguage();
  const rows = messageRows(quiz.answers, t.quiz);
  const empty = rows.every((r) => !r.value);
  return (
    <div className="phone" aria-hidden>
      <div className="phone-top"><Image src="/favicon.png" width={44} height={44} alt="" /><div><b>Dr. Smriti Agrawaal</b><span>{t.previewTitle}</span></div></div>
      <div className="chat">
        <AnimatePresence mode="popLayout" initial={false}>
          {empty ? (
            <motion.div key="empty" className="hint" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.25, filter: "blur(6px)" }} transition={{ duration: 0.4, ease }}>
              <svg viewBox="0 0 120 100"><path className="bob" d="M22 14h76a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14H52L32 94V76H22A14 14 0 0 1 8 62V28a14 14 0 0 1 14-14Z" fill="#fff" stroke="#002663" strokeWidth="3" strokeLinejoin="round" /><path className="bob" d="M60 27c8 8 9 22 0 36-9-14-8-28 0-36ZM36 42c10 0 18 8 21 21-12 0-20-9-21-21ZM84 42c-10 0-18 8-21 21 12 0 20-9 21-21Z" fill="#da871d" /></svg>
              <p>{t.previewEmpty}</p>
            </motion.div>
          ) : (
            <motion.div key="bubble" className="bubble" initial={{ opacity: 0, scale: 0.6, y: 60 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", stiffness: 240, damping: 22 }}>
              <p>{t.quiz.msg}</p>
              {rows.map((r, i) => (
                <div className="line" key={r.key}>
                  <span>{r.label}</span>
                  <AnimatePresence mode="wait" initial={false}>
                    {r.value
                      ? <motion.b key={r.value} initial={{ opacity: 0, filter: "blur(5px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>{r.value}</motion.b>
                      : <motion.i key="wait" className="bone" style={{ width: `${46 + ((i * 29) % 42)}%` }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} />}
                  </AnimatePresence>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** Question with several answers: each pick lands on a stack that fans out when pointed at. */
function Many({ quiz, step }: { quiz: Quiz; step: Question }) {
  const { t } = useLanguage();
  const names = t.quiz[step].o as Record<string, string>, picked = quiz.answers[step];
  return (
    <div className="tray">
      <AnimatePresence>
        {picked.length > 0 && (
          <motion.div className="tray-in" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} transition={{ type: "spring", stiffness: 280, damping: 26 }}>
            <div className="stack" aria-hidden>
              <AnimatePresence mode="popLayout">
                {picked.map((k, i) => (
                  <motion.span layout key={k} style={{ zIndex: i }} initial={{ opacity: 0, y: -90, rotate: -14, scale: 1.2 }} animate={{ opacity: 1, y: 0, rotate: (i - (picked.length - 1) / 2) * 4, scale: 1 }}
                    exit={{ opacity: 0, y: -50, rotate: 14, scale: 0.8 }} transition={{ type: "spring", stiffness: 330, damping: 24 }}>{names[k]}</motion.span>
                ))}
              </AnimatePresence>
            </div>
            <span className="count" role="status">{fill(t.quiz.chosen, { n: picked.length })}</span>
            <button type="button" className="btn navy" onClick={() => quiz.confirm(step)}><span>{t.quiz.next}</span></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Details({ quiz, onCharged }: { quiz: Quiz; onCharged: (el: HTMLElement) => void }) {
  const { t } = useLanguage();
  const q = t.quiz, a = quiz.answers;
  const [bad, setBad] = useState(0);

  const allow = () => {
    const miss = a.name.trim().length < 2 ? "q-name" : a.city.trim().length < 2 ? "q-city" : !a.ack ? "q-ack" : null;
    if (!miss) { setBad(0); return true; }
    setBad((n) => n + 1);
    // After the shake has redrawn the field
    requestAnimationFrame(() => document.getElementById(miss)?.focus());
    return false;
  };
  const confirm = () => { window.open(whatsappUrl(a, q), "_blank", "noopener"); quiz.go("done"); };
  const submit = (e: FormEvent) => { e.preventDefault(); if (allow()) confirm(); };

  return (
    <form noValidate onSubmit={submit}>
      <div className="review">
        <p><b>{q.review}</b><span>{q.swipe}</span></p>
        <ul>{quiz.steps.map((k) => <SwipeRow key={k} label={q.l[k]} value={answerText(a, k, q)} action={q.change} onAction={() => quiz.edit(k)} />)}</ul>
      </div>
      {a.health.includes("preg") && <p className="note">{q.pregNote}</p>}
      <div className="pairs">
        <Field id="q-name" label={q.name} value={a.name} complete="name" bad={bad} onChange={(name) => quiz.set({ name })} />
        <Field id="q-city" label={q.city} value={a.city} complete="address-level2" bad={bad} onChange={(city) => quiz.set({ city })} />
      </div>
      <label className={`tick${bad && !a.ack ? " wrong" : ""}`} htmlFor="q-ack">
        <input id="q-ack" type="checkbox" checked={a.ack} onChange={(e) => quiz.set({ ack: e.target.checked })} /><span>{fill(q.ack)}</span>
      </label>
      <p role="alert" className="err">{bad ? q.err : ""}</p>
      <HoldButton label={q.hold} ready={q.release} allow={allow} onCharged={onCharged} onConfirm={confirm} />
      <button type="submit" className="back">{q.tap}</button>
      <p className="small">{q.sendNote}</p>
    </form>
  );
}

export default function Booking({ quiz }: { quiz: Quiz }) {
  const { t } = useLanguage();
  const q = t.quiz, { step, answers: a, dir } = quiz;
  const many = isQuestion(step) && isMany(step);
  const title = isQuestion(step) ? q[step].q : { details: q.last, done: q.doneT, u18: q.u18T, look: q.lookT }[step];
  const [shot, setShot] = useState<{ id: number; x: number; y: number } | null>(null);

  const burst = (el: HTMLElement) => {
    const r = el.getBoundingClientRect(), w = box.current!.parentElement!.getBoundingClientRect();
    setShot((s) => ({ id: (s?.id ?? 0) + 1, x: r.left - w.left + r.width / 2, y: r.top - w.top + r.height / 2 }));
  };

  // Move focus to each new question so keyboard and screen-reader users follow along
  const box = useRef<HTMLDivElement>(null), last = useRef(step);
  useEffect(() => {
    if (last.current === step) return;
    last.current = step;
    const id = setTimeout(() => {
      box.current?.querySelector<HTMLElement>("[data-step] h3")?.focus({ preventScroll: true });
      if (box.current && box.current.getBoundingClientRect().top < 0) box.current.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 380);
    return () => clearTimeout(id);
  }, [step]);

  const options = step === "plan" ? plansFor(a.concern) : isQuestion(step) ? Object.keys(q[step].o) : [];
  return (
    <section className="book" id="book">
      <div className="book-side">
        <Title>{t.bookTitle}</Title>
        <Reveal><p className="lead">{t.bookLead}</p></Reveal>
        <Reveal className="phone-wrap" delay={0.1} y={90}><Chat quiz={quiz} /></Reveal>
      </div>
      <Reveal className="quiz-wrap" y={70}>
        <div className="quiz" ref={box}>
          {(isQuestion(step) || step === "details") && (
            <div className="bar"><span>{fill(q.step, { n: quiz.number, t: quiz.total })}</span>
              <div>{Array.from({ length: quiz.total }, (_, i) => <i key={i}><motion.b initial={false} animate={{ scaleX: i < quiz.number ? 1 : 0 }} transition={{ duration: 0.55, ease }} /></i>)}</div>
            </div>
          )}
          <LayoutGroup>
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div data-step key={step} className="step" custom={dir}
                variants={{ in: (d: number) => ({ opacity: 0, x: 60 * d }), on: { opacity: 1, x: 0 }, out: (d: number) => ({ opacity: 0, x: -60 * d }) }}
                initial="in" animate="on" exit="out" transition={{ duration: 0.3, ease }}>
                {step === "done" && (
                  <svg className="ok" viewBox="0 0 80 80" aria-hidden><motion.circle cx="40" cy="40" r="36" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 180, damping: 13 }} /><motion.path d="M24 41l11 11 21-23" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.5 }} /></svg>
                )}
                <h3 tabIndex={-1}>{title}</h3>
                {many && <p className="small many">{q.many}</p>}
                {isQuestion(step) && (
                  <div className="opts">
                    {options.map((k, i) => (
                      <motion.button key={k} type="button" className={many ? "box" : ""} aria-pressed={a[step].includes(k)} onClick={() => (many ? quiz.toggle(step, k) : quiz.answer(step, k))}
                        initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.05, duration: 0.45, ease }} whileTap={{ scale: 0.97 }}>
                        <span>{(q[step].o as Record<string, string>)[k]}</span>
                        {step === "plan" ? <b>{rupees(fees[k as PlanId])}</b> : <i aria-hidden />}
                      </motion.button>
                    ))}
                  </div>
                )}
                {many && <Many quiz={quiz} step={step} />}
                {step === "details" && <Details quiz={quiz} onCharged={burst} />}
                {step === "done" && <><p>{q.done}</p><a className="btn navy" href={whatsappUrl(a, q)} target="_blank" rel="noopener"><span>{q.again}</span></a><button type="button" className="back" onClick={quiz.restart}>{q.restart}</button></>}
                {step === "u18" && <p>{q.u18}</p>}
                {step === "look" && <><p>{q.look}</p><a className="btn navy" href="#fees"><span>{q.lookFees}</span></a><button type="button" className="back" onClick={() => quiz.go("start", -1)}>{q.lookReady}</button></>}
                {quiz.previous && step !== "look" && <button type="button" className="back" onClick={() => quiz.go(quiz.previous!, -1)}>{q.back}</button>}
              </motion.div>
            </AnimatePresence>
          </LayoutGroup>
        </div>
        <Particles shot={shot} />
      </Reveal>
    </section>
  );
}
