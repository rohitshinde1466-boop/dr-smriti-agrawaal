"use client";
import { useMemo, useState } from "react";
import type { Content } from "./content";
import { fees, practice, rupees, type PlanId } from "./practice";

export const ORDER = ["concern", "age", "since", "health", "plan", "start"] as const;
export type Question = (typeof ORDER)[number];
export type Step = Question | "details" | "done" | "u18" | "look";
/** Every answer is a list; only `concern` and `health` can hold more than one. */
export type Answers = Record<Question, string[]> & { name: string; city: string; ack: boolean };

export const isMany = (q: Question) => q === "concern" || q === "health";

export const plansFor = (concern: string[]): PlanId[] =>
  concern.length !== 1 ? ["consult", "weight1", "weight3", "pcos3"] : concern[0] === "weight" ? ["consult", "weight1", "weight3"] : ["consult", "pcos3"];

const blank: Answers = { concern: [], age: [], since: [], health: [], plan: [], start: [], name: "", city: "", ack: false };

/** Pregnant or breastfeeding: consultation only, so the plan question is skipped. */
const stepsFor = (a: Answers): Question[] => ORDER.filter((s) => s !== "plan" || !a.health.includes("preg"));

/** Keeps the chosen plan in line with the other answers. */
function tidy(a: Answers, before: Answers): Answers {
  if (a.health.includes("preg")) return { ...a, plan: ["consult"] };
  if (before.health.includes("preg")) return { ...a, plan: [] };
  return { ...a, plan: a.plan.filter((p) => plansFor(a.concern).includes(p as PlanId)) };
}

export function answerText(a: Answers, k: Question, q: Content["quiz"]) {
  const names = q[k].o as Record<string, string>;
  return a[k].map((v) => (k === "plan" ? `${names[v]} (${rupees(fees[v as PlanId])})` : names[v])).join(" + ");
}

/** The lines of the WhatsApp message, in order. Unanswered lines have an empty value. */
export const messageRows = (a: Answers, q: Content["quiz"]) => [
  { key: "name", label: q.l.name, value: a.name.trim() },
  { key: "city", label: q.l.city, value: a.city.trim() },
  ...ORDER.map((k) => ({ key: k as string, label: q.l[k], value: answerText(a, k, q) })),
];

export function whatsappUrl(a: Answers, q: Content["quiz"]) {
  const text = [q.msg, "", ...messageRows(a, q).map((r) => `${r.label}: ${r.value}`), "", q.msgAck].join("\n");
  return `https://wa.me/${practice.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function useQuiz() {
  const [answers, setAnswers] = useState<Answers>(blank);
  const [step, setStep] = useState<Step>("concern");
  const [dir, setDir] = useState(1);
  const [editing, setEditing] = useState(false);

  return useMemo(() => {
    const steps = stepsFor(answers);
    const go = (to: Step, d = 1) => { setDir(d); setStep(to); };

    const advance = (q: Question, a: Answers) => {
      if (a.age[0] === "u18") return go("u18");
      if (a.start[0] === "look") return go("look");
      const s = stepsFor(a);
      // When changing one answer from the review, return there unless the change opened a gap
      const to = editing ? s.find((k) => a[k].length === 0) : s[s.indexOf(q) + 1];
      if (!to) setEditing(false);
      go(to ?? "details");
    };

    const store = (a: Answers) => { const b = tidy(a, answers); setAnswers(b); return b; };

    const previous: Step | undefined =
      step === "u18" ? "age" : step === "look" || step === "details" ? "start" : step === "done" ? undefined : steps[steps.indexOf(step) - 1];

    return {
      answers, step, dir, go, previous, steps,
      total: steps.length + 1,
      number: step === "details" || step === "done" ? steps.length + 1 : Math.max(1, steps.indexOf(step as Question) + 1),
      set: (patch: Partial<Pick<Answers, "name" | "city" | "ack">>) => setAnswers((a) => ({ ...a, ...patch })),
      /** Single choice: store it and move on. */
      answer: (q: Question, value: string) => advance(q, store({ ...answers, [q]: [value] })),
      /** Several choices: add or remove one. "Nothing in particular" clears the others. */
      toggle: (q: Question, value: string) => {
        const now = answers[q];
        store({ ...answers, [q]: now.includes(value) ? now.filter((v) => v !== value) : value === "none" ? ["none"] : [...now.filter((v) => v !== "none"), value] });
      },
      confirm: (q: Question) => advance(q, answers),
      edit: (q: Question) => { setEditing(true); go(q, -1); },
      begin: (concern: string) => { store({ ...answers, concern: [concern] }); setEditing(false); go("age"); },
      restart: () => { setAnswers(blank); setEditing(false); go("concern", -1); },
    };
  }, [answers, step, dir, editing]);
}

export type Quiz = ReturnType<typeof useQuiz>;
