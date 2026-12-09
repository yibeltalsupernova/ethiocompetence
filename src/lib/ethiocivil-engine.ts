import { z } from "zod";
import {
  FRAMEWORK_UNITS,
  type ExamQuestionCount,
  type JobTier,
  type LanguagePref,
} from "@/data/framework";
import { QUESTION_BANK, type CompetencyQuestion } from "@/data/questions";
import { PAYMENTS_ENABLED } from "@/lib/payment-availability";

export const QUIZ_PASS_THRESHOLD_PCT = 70;
export const PREMIUM_MIN_QUESTIONS = 50;
export const PREMIUM_PRICE_ETB = 149;
export const MIN_FONT_SIZE = 13;
export const MAX_FONT_SIZE = 19;

export interface ClusterScore {
  right: number;
  total: number;
}

export interface ExamResultSummary {
  id?: string;
  jobTier: JobTier;
  correct: number;
  total: number;
  scorePct: number;
  clusterStats: Record<string, ClusterScore>;
  completedAt?: string;
}

export interface ExamQuestionInstance extends CompetencyQuestion {
  instanceIndex: number;
}

/** >70% section quiz gate: unit 0 is always unlocked; subsequent units require prior completion when gate is ON. */
export function isUnitUnlocked(
  unitIndex: number,
  completedUnits: string[],
  quizGateEnabled: boolean,
): boolean {
  if (!quizGateEnabled) return true;
  if (unitIndex <= 0) return true;
  const prevUnit = FRAMEWORK_UNITS[unitIndex - 1];
  if (!prevUnit) return true;
  return completedUnits.includes(prevUnit.id);
}

export function requiresPremiumForCount(count: ExamQuestionCount, isPremium: boolean): boolean {
  return PAYMENTS_ENABLED && count >= PREMIUM_MIN_QUESTIONS && !isPremium;
}

export const MINI_QUIZ_SIZE = 4;

export type RandomSource = () => number;

/** Fisher–Yates copy; never mutates the input. */
export function shuffled<T>(items: readonly T[], rng: RandomSource = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Reorders the answer choices identically in both languages and moves the answer index with them. */
export function shuffleQuestionOptions<T extends CompetencyQuestion>(
  question: T,
  rng: RandomSource = Math.random,
): T {
  const order = shuffled([0, 1, 2, 3], rng);
  const reorder = (side: CompetencyQuestion["en"]): CompetencyQuestion["en"] => ({
    ...side,
    options: order.map((from) => side.options[from]!) as [string, string, string, string],
    answer: order.indexOf(side.answer),
  });
  return { ...question, en: reorder(question.en), am: reorder(question.am) };
}

/**
 * A unit check asks only about its own unit; it never borrows questions from other units.
 * Question order and answer order are reshuffled on every attempt.
 */
export function buildMiniQuizQuestions(
  unitId: string,
  rng: RandomSource = Math.random,
): CompetencyQuestion[] {
  return shuffled(
    QUESTION_BANK.filter((q) => q.unitId === unitId),
    rng,
  )
    .slice(0, MINI_QUIZ_SIZE)
    .map((q) => shuffleQuestionOptions(q, rng));
}

export function evaluateMiniQuiz(
  questions: CompetencyQuestion[],
  answers: Record<number, number>,
  lang: LanguagePref,
): { correctCount: number; total: number; pct: number; passed: boolean } {
  const langKey = lang === "am" ? "am" : "en";
  let correctCount = 0;
  questions.forEach((q, idx) => {
    if (answers[idx] === q[langKey].answer) {
      correctCount += 1;
    }
  });
  const total = questions.length;
  const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  return { correctCount, total, pct, passed: pct > QUIZ_PASS_THRESHOLD_PCT };
}

export function buildExamQuestions(
  jobTier: JobTier,
  questionCount: ExamQuestionCount,
  rng: RandomSource = Math.random,
): ExamQuestionInstance[] {
  const tierPool =
    jobTier === "All"
      ? [...QUESTION_BANK]
      : QUESTION_BANK.filter((q) => q.tier === jobTier || q.tier === "All");
  const source = tierPool.length > 0 ? tierPool : QUESTION_BANK;
  const questions: ExamQuestionInstance[] = [];
  // Each pass through the pool is reshuffled, so no question repeats until the pool is used up.
  while (questions.length < questionCount) {
    for (const base of shuffled(source, rng)) {
      if (questions.length >= questionCount) break;
      questions.push({ ...shuffleQuestionOptions(base, rng), instanceIndex: questions.length });
    }
  }
  return questions;
}

export function calculateExamDurationSec(questionCount: ExamQuestionCount): number {
  return Math.max(300, questionCount * 60);
}

export function evaluateExamSession(
  jobTier: JobTier,
  questions: ExamQuestionInstance[],
  answers: Record<number, number>,
  lang: LanguagePref,
): ExamResultSummary {
  const langKey = lang === "am" ? "am" : "en";
  let correct = 0;
  const clusterStats: Record<string, ClusterScore> = {};

  questions.forEach((q, i) => {
    const isRight = answers[i] === q[langKey].answer;
    if (isRight) correct += 1;
    const existing = clusterStats[q.cluster] ?? { right: 0, total: 0 };
    existing.total += 1;
    if (isRight) existing.right += 1;
    clusterStats[q.cluster] = existing;
  });

  const total = questions.length;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { jobTier, correct, total, scorePct, clusterStats };
}

export function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function clampFontSize(size: number): number {
  if (!Number.isFinite(size)) return 15;
  return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)));
}

export const profileEditSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(120, "Name is too long"),
  fullNameAm: z.string().trim().min(1, "Amharic name is required").max(120, "Name is too long"),
  phone: z.string().trim().max(30, "Phone number is too long"),
  institution: z
    .string()
    .trim()
    .min(1, "Institution is required")
    .max(160, "Institution is too long"),
});

export const noteInputSchema = z.object({
  title: z
    .string()
    .trim()
    .max(160, "Title is too long")
    .transform((v) => v || "Study Note"),
  body: z.string().trim().min(1, "Please enter note text.").max(4000, "Note is too long"),
});

export const supportMessageSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please write a message first.")
    .max(2000, "Message is too long"),
});
