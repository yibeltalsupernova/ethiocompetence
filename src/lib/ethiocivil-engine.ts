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

export function buildMiniQuizQuestions(unitId: string): CompetencyQuestion[] {
  const unitQs = QUESTION_BANK.filter((q) => q.unitId === unitId);
  const pool: CompetencyQuestion[] = [...unitQs];
  for (const q of QUESTION_BANK) {
    if (pool.length >= 4) break;
    if (!pool.some((item) => item.id === q.id)) {
      pool.push(q);
    }
  }
  return pool.slice(0, 4);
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
): ExamQuestionInstance[] {
  const tierPool =
    jobTier === "All"
      ? [...QUESTION_BANK]
      : QUESTION_BANK.filter((q) => q.tier === jobTier || q.tier === "All");
  const source = tierPool.length > 0 ? tierPool : QUESTION_BANK;
  const questions: ExamQuestionInstance[] = [];
  for (let i = 0; i < questionCount; i++) {
    const base = source[i % source.length];
    if (base) {
      questions.push({ ...base, instanceIndex: i });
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
