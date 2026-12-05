import { useEffect, useState } from "react";
import { Clock, Flag, Lightbulb, Lock, Star } from "lucide-react";
import type { ExamMode, ExamQuestionCount, JobTier, LanguagePref } from "@/data/framework";
import type { ActiveExamSession, ExamConfig } from "@/hooks/use-ethiocivil-store";
import {
  buildExamQuestions,
  calculateExamDurationSec,
  evaluateExamSession,
  formatSeconds,
  requiresPremiumForCount,
  type ExamResultSummary,
} from "@/lib/ethiocivil-engine";
import { PaymentModal } from "./PaymentModal";

interface ExamTabProps {
  isPremium: boolean;
  isSignedIn: boolean;
  examConfig: ExamConfig;
  examSession: ActiveExamSession | null;
  lastExamResult: ExamResultSummary | null;
  examHistory: ExamResultSummary[];
  onUpdateConfig: (partial: Partial<ExamConfig>) => void;
  onUpdateSession: (session: ActiveExamSession | null) => void;
  onFinishExam: (result: ExamResultSummary, lang: LanguagePref, mode: ExamMode) => void;
  onUnlockPremium: (gateway: "Telebirr" | "Chapa") => Promise<void>;
}

const TIER_OPTIONS: Array<{ id: JobTier; label: string }> = [
  { id: "Technician", label: "Technician / ቴክኒሽያን" },
  { id: "Professional", label: "Professional / ፕሮፌሽናል" },
  { id: "Leadership", label: "Leadership / ሥራ መሪ" },
  { id: "All", label: "All Tiers / ሁሉም ፈርጆች" },
];

const QUESTION_COUNTS: ExamQuestionCount[] = [10, 20, 50, 100, 200];

export function ExamTab({
  isPremium,
  isSignedIn,
  examConfig,
  examSession,
  lastExamResult,
  examHistory,
  onUpdateConfig,
  onUpdateSession,
  onFinishExam,
  onUnlockPremium,
}: ExamTabProps) {
  const [paymentCount, setPaymentCount] = useState<number | null>(null);
  const [resultModal, setResultModal] = useState<ExamResultSummary | null>(null);

  function finishSession(session: ActiveExamSession) {
    const summary = evaluateExamSession(
      session.jobTier,
      session.questions,
      session.answers,
      session.lang,
    );
    onFinishExam(summary, session.lang, session.mode);
    setResultModal(summary);
  }

  useEffect(() => {
    if (!examSession || examSession.mode !== "timed") return;
    const timer = window.setInterval(() => {
      if (examSession.remainingSec <= 1) {
        window.clearInterval(timer);
        finishSession(examSession);
        return;
      }
      onUpdateSession({ ...examSession, remainingSec: examSession.remainingSec - 1 });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [examSession]);

  function handleSelectCount(cnt: ExamQuestionCount) {
    if (requiresPremiumForCount(cnt, isPremium)) {
      setPaymentCount(cnt);
      return;
    }
    onUpdateConfig({ questionCount: cnt });
  }

  function handleStartExam() {
    if (requiresPremiumForCount(examConfig.questionCount, isPremium)) {
      setPaymentCount(examConfig.questionCount);
      return;
    }
    const questions = buildExamQuestions(examConfig.jobTier, examConfig.questionCount);
    const durationSec = calculateExamDurationSec(examConfig.questionCount);
    onUpdateSession({
      jobTier: examConfig.jobTier,
      lang: examConfig.lang,
      mode: examConfig.mode,
      questions,
      currentIdx: 0,
      answers: {},
      flagged: [],
      remainingSec: durationSec,
    });
  }

  if (examSession) {
    const q = examSession.questions[examSession.currentIdx];
    if (!q) return null;
    const langKey = examSession.lang === "am" ? "am" : "en";
    const qContent = q[langKey];
    const picked = examSession.answers[examSession.currentIdx];
    const isFlagged = examSession.flagged.includes(examSession.currentIdx);

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-2xl border border-border bg-card p-3 text-xs">
          <div>
            <span className="font-extrabold text-primary">{examSession.jobTier}</span>
            <span className="text-muted-foreground">
              {" "}
              • Q{examSession.currentIdx + 1}/{examSession.questions.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {examSession.mode === "timed" && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-gold-soft px-2 py-0.5 font-extrabold text-gold-text">
                <Clock className="h-3 w-3" /> {formatSeconds(examSession.remainingSec)}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                const nextFlagged = isFlagged
                  ? examSession.flagged.filter((i) => i !== examSession.currentIdx)
                  : [...examSession.flagged, examSession.currentIdx];
                onUpdateSession({ ...examSession, flagged: nextFlagged });
              }}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-bold ${
                isFlagged
                  ? "bg-gold-soft text-gold-text"
                  : "bg-surface-muted text-muted-foreground"
              }`}
            >
              <Flag className="h-3 w-3" /> {isFlagged ? "Flagged" : "Flag"}
            </button>
          </div>
        </div>

        <div className="scroll-thin flex gap-1 overflow-x-auto pb-1">
          {examSession.questions.map((item, idx) => {
            const answered = examSession.answers[idx] !== undefined;
            const flg = examSession.flagged.includes(idx);
            const curr = idx === examSession.currentIdx;
            return (
              <button
                key={`${item.id}-${item.instanceIndex}`}
                type="button"
                onClick={() => onUpdateSession({ ...examSession, currentIdx: idx })}
                className={`h-7 w-7 shrink-0 rounded-lg border text-[11px] font-extrabold transition ${
                  curr
                    ? "border-primary bg-primary text-primary-foreground"
                    : flg
                      ? "border-gold bg-gold-soft text-gold-text"
                      : answered
                        ? "border-success/50 bg-success-soft text-success-text"
                        : "border-border bg-surface-muted text-foreground"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 rounded-3xl border border-border bg-card p-4 shadow-sm">
          <div className="text-[10px] font-bold text-muted-foreground uppercase">
            Cluster: {q.cluster} • Tier: {q.tier}
          </div>
          <p className="text-sm leading-snug font-bold">{qContent.q}</p>
          {examSession.lang === "bilingual" && (
            <p className="text-xs font-semibold text-primary">{q.am.q}</p>
          )}

          <div className="space-y-2">
            {qContent.options.map((opt, idx) => {
              const isSelected = picked === idx;
              const showFeedback = examSession.mode === "practice" && picked !== undefined;
              const isCorrectOpt = idx === qContent.answer;
              let btnStyle = "border-border bg-surface-muted text-foreground hover:border-primary/60";
              if (showFeedback) {
                if (isCorrectOpt) {
                  btnStyle = "border-success bg-success text-success-foreground";
                } else if (isSelected) {
                  btnStyle = "border-destructive bg-destructive text-destructive-foreground";
                }
              } else if (isSelected) {
                btnStyle = "border-primary bg-primary text-primary-foreground";
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    onUpdateSession({
                      ...examSession,
                      answers: { ...examSession.answers, [examSession.currentIdx]: idx },
                    })
                  }
                  className={`w-full rounded-2xl border p-3 text-left text-xs font-semibold transition ${btnStyle}`}
                >
                  <span className="mr-1.5 font-extrabold">{String.fromCharCode(65 + idx)}.</span>
                  {opt}
                  {examSession.lang === "bilingual" && (
                    <span className="mt-0.5 block text-[11px] opacity-90">{q.am.options[idx]}</span>
                  )}
                </button>
              );
            })}
          </div>

          {examSession.mode === "practice" && picked !== undefined && (
            <div className="rounded-2xl border border-success/35 bg-success-soft p-3 text-xs">
              <div className="mb-0.5 font-extrabold text-success-text">Rationale / ማብራሪያ</div>
              <div>{qContent.rationale}</div>
              {examSession.lang === "bilingual" && (
                <div className="mt-1 text-[11px] opacity-90">{q.am.rationale}</div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={examSession.currentIdx === 0}
              onClick={() =>
                onUpdateSession({
                  ...examSession,
                  currentIdx: Math.max(0, examSession.currentIdx - 1),
                })
              }
              className="rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs font-bold disabled:opacity-35"
            >
              ← Prev
            </button>
            {examSession.currentIdx < examSession.questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  onUpdateSession({ ...examSession, currentIdx: examSession.currentIdx + 1 })
                }
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
              >
                Next →
              </button>
            ) : (
              <button
                type="button"
                onClick={() => finishSession(examSession)}
                className="rounded-xl bg-gold px-4 py-2 text-xs font-extrabold text-gold-foreground"
              >
                Finish Exam ✓
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => finishSession(examSession)}
          className="w-full rounded-xl py-2 text-xs font-bold text-danger-text"
        >
          Submit &amp; End Exam Now
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="hero-gradient rounded-2xl p-4 shadow">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-gold uppercase">
              Mock Exam Simulator • ፈተና ውሰድ
            </span>
            <h2 className="text-base font-extrabold">Behavioral Competency Exam</h2>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
              isPremium
                ? "bg-gold text-gold-foreground"
                : "bg-brand-hero-foreground/15 text-brand-hero-foreground"
            }`}
          >
            {isPremium && <Star className="h-3 w-3" />} {isPremium ? "PREMIUM" : "FREE TIER"}
          </span>
        </div>
        <p className="mt-1 text-[11px] text-brand-hero-muted">
          Select your Job Tier below before starting. Questions span Work, People, Results &amp;
          Assessment Principles.
        </p>
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5">
        <div className="text-xs font-bold">1. Select Job Tier / የሥራ ፈርጅ ይምረጡ</div>
        <div className="grid grid-cols-2 gap-1.5">
          {TIER_OPTIONS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => onUpdateConfig({ jobTier: tier.id })}
              className={`rounded-xl border px-2.5 py-2.5 text-left text-xs font-bold transition ${
                examConfig.jobTier === tier.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-muted text-foreground hover:border-primary/60"
              }`}
            >
              {tier.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5">
        <div className="flex justify-between text-xs font-bold">
          <span>2. Number of Questions / የጥያቄ ብዛት</span>
          <span className="text-[10px] text-gold-text">50–200 Qs: Premium Pack</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {QUESTION_COUNTS.map((cnt) => {
            const locked = requiresPremiumForCount(cnt, isPremium);
            return (
              <button
                key={cnt}
                type="button"
                onClick={() => handleSelectCount(cnt)}
                className={`flex flex-col items-center justify-center rounded-xl border py-2 text-xs font-extrabold transition ${
                  examConfig.questionCount === cnt
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface-muted text-foreground"
                }`}
              >
                <span>{cnt}</span>
                {locked && <Lock className="mt-0.5 h-2.5 w-2.5 text-gold-text" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3.5">
        <div>
          <div className="mb-1.5 text-xs font-bold">3. Exam Language / የፈተና ቋንቋ</div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "am", label: "አማርኛ" },
                { id: "en", label: "English" },
                { id: "bilingual", label: "Bilingual" },
              ] as Array<{ id: LanguagePref; label: string }>
            ).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onUpdateConfig({ lang: l.id })}
                className={`rounded-xl border py-2 text-xs font-bold transition ${
                  examConfig.lang === l.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-surface-muted text-foreground"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-bold">4. Mode / የፈተና ሁኔታ</div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateConfig({ mode: "practice" })}
              className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-bold transition ${
                examConfig.mode === "practice"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-muted text-foreground"
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" /> Practice + Rationale
            </button>
            <button
              type="button"
              onClick={() => onUpdateConfig({ mode: "timed" })}
              className={`inline-flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-bold transition ${
                examConfig.mode === "timed"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-muted text-foreground"
              }`}
            >
              <Clock className="h-3.5 w-3.5" /> Timed Simulation
            </button>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleStartExam}
        className="hero-gradient w-full rounded-2xl py-3.5 text-sm font-extrabold shadow-lg transition hover:opacity-95"
      >
        Start Exam ({examConfig.jobTier} • {examConfig.questionCount} Qs) →
      </button>

      {lastExamResult && (
        <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold">Last Exam Result / የመጨረሻ ውጤት</span>
            <span className="text-xs font-extrabold text-primary">{lastExamResult.scorePct}%</span>
          </div>
          <div className="text-[11px] text-muted-foreground">
            Tier: <b>{lastExamResult.jobTier}</b> • Correct:{" "}
            <b>
              {lastExamResult.correct}/{lastExamResult.total}
            </b>
            {examHistory.length > 1 && ` • ${examHistory.length} saved attempts`}
          </div>
          <button
            type="button"
            onClick={() => setResultModal(lastExamResult)}
            className="text-xs font-bold text-primary underline"
          >
            View Cluster Breakdown &amp; Score
          </button>
        </div>
      )}

      {paymentCount !== null && (
        <PaymentModal
          requestedCount={paymentCount}
          isSignedIn={isSignedIn}
          onUnlock={onUnlockPremium}
          onClose={() => setPaymentCount(null)}
        />
      )}

      {resultModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResultModal(null);
          }}
        >
          <div className="w-full max-w-[410px] space-y-3 rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl">
            <div className="rounded-2xl bg-success-soft p-3 text-center">
              <div className="text-xs font-bold text-success-text uppercase">
                {resultModal.jobTier} Tier Exam
              </div>
              <div className="mt-0.5 text-2xl font-extrabold">{resultModal.scorePct}%</div>
              <div className="text-xs text-muted-foreground">
                {resultModal.correct} of {resultModal.total} correct
              </div>
            </div>
            <div className="text-xs font-extrabold">Breakdown by Competency Cluster</div>
            <div className="divide-y divide-border">
              {Object.entries(resultModal.clusterStats).map(([cl, st]) => {
                const pct = st.total > 0 ? Math.round((st.right / st.total) * 100) : 0;
                return (
                  <div key={cl} className="flex items-center justify-between py-2 text-xs">
                    <span className="font-bold">{cl}</span>
                    <span className="font-extrabold text-primary">
                      {st.right}/{st.total} ({pct}%)
                    </span>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => setResultModal(null)}
              className="w-full rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}