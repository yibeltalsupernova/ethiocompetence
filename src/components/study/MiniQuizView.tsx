import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { FRAMEWORK_UNITS, type LanguagePref } from "@/data/framework";
import { buildMiniQuizQuestions, evaluateMiniQuiz } from "@/lib/ethiocivil-engine";

interface MiniQuizViewProps {
  unitId: string;
  language: LanguagePref;
  onPass: (unitId: string, pct: number) => void;
  onExit: () => void;
}

export function MiniQuizView({ unitId, language, onPass, onExit }: MiniQuizViewProps) {
  const unit = FRAMEWORK_UNITS.find((u) => u.id === unitId) ?? FRAMEWORK_UNITS[0];
  const [questions, setQuestions] = useState(() => buildMiniQuizQuestions(unitId));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [finished, setFinished] = useState(false);

  const langKey = language === "am" ? "am" : "en";

  function handleSubmit() {
    const result = evaluateMiniQuiz(questions, answers, language);
    if (result.passed) {
      onPass(unitId, result.pct);
    }
    setFinished(true);
  }

  function handleRetry() {
    setQuestions(buildMiniQuizQuestions(unitId));
    setCurrentIdx(0);
    setAnswers({});
    setFinished(false);
  }

  if (!finished) {
    const qItem = questions[currentIdx];
    if (!qItem) return null;
    const qText = qItem[langKey];
    const selected = answers[currentIdx];

    return (
      <div className="space-y-3.5 rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-primary">
            Unit check · {currentIdx + 1} of {questions.length}
          </span>
          <button
            type="button"
            onClick={onExit}
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Close
          </button>
        </div>
        <div className="text-xs font-bold text-muted-foreground">{unit?.titleEn}</div>

        <p className="text-sm leading-snug font-bold">{qText.q}</p>
        {language === "bilingual" && (
          <p className="text-xs font-semibold text-primary">{qItem.am.q}</p>
        )}

        <div className="space-y-2">
          {qText.options.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setAnswers((prev) => ({ ...prev, [currentIdx]: idx }))}
              className={`w-full rounded-2xl border p-3 text-left text-xs font-semibold transition ${
                selected === idx
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-muted text-foreground hover:border-primary/60"
              }`}
            >
              <span className="mr-1.5 font-extrabold">{String.fromCharCode(65 + idx)}.</span>
              {opt}
              {language === "bilingual" && (
                <span className="mt-0.5 block text-[11px] opacity-85">{qItem.am.options[idx]}</span>
              )}
            </button>
          ))}
        </div>

        <div className="flex justify-between pt-2">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="rounded-xl border border-border bg-surface-muted px-3.5 py-2 text-xs font-bold disabled:opacity-35"
          >
            ← Back
          </button>
          {currentIdx < questions.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => i + 1)}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              Submit answers
            </button>
          )}
        </div>
      </div>
    );
  }

  const result = evaluateMiniQuiz(questions, answers, language);

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <div
        className={`rounded-2xl border p-4 text-center ${
          result.passed
            ? "border-success/35 bg-success-soft text-success-text"
            : "border-destructive/35 bg-danger-soft text-danger-text"
        }`}
      >
        <div className="mb-1 flex justify-center">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div className="text-xl font-bold text-foreground">
          {result.pct}% ({result.correctCount}/{result.total})
        </div>
        <div className="mt-1 text-xs font-semibold">
          {result.passed
            ? "Passed — next unit is unlocked"
            : "Score above 70% (3/4) to unlock the next unit"}
        </div>
      </div>

      <div className="scroll-thin max-h-64 space-y-2 overflow-y-auto pr-1">
        {questions.map((q, i) => {
          const picked = answers[i];
          const rightIdx = q[langKey].answer;
          const isRight = picked === rightIdx;
          return (
            <div key={q.id} className="space-y-1 rounded-2xl bg-surface-muted p-3 text-xs">
              <div className="font-bold">
                {i + 1}. {q[langKey].q}
              </div>
              <div className={isRight ? "font-bold text-success-text" : "font-bold text-danger-text"}>
                Your answer:{" "}
                {picked !== undefined ? (q[langKey].options[picked] ?? "Unanswered") : "Unanswered"}{" "}
                {isRight ? "✓" : `(Correct: ${q[langKey].options[rightIdx] ?? ""})`}
              </div>
              <div className="text-[11px] text-muted-foreground">{q[langKey].rationale}</div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted py-2.5 text-xs font-bold"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Retry Quiz
        </button>
        <button
          type="button"
          onClick={onExit}
          className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-extrabold text-primary-foreground"
        >
          Back to Reader
        </button>
      </div>
    </div>
  );
}