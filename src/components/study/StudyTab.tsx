import { useState, type FormEvent } from "react";
import { Bookmark, Check, FileText, Flame, Lock, Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import {
  FRAMEWORK_UNITS,
  type HighlightColor,
  type LanguagePref,
} from "@/data/framework";
import type { StudyHighlight, StudyPrefsState } from "@/hooks/use-ethiocivil-store";
import { isUnitUnlocked, noteInputSchema } from "@/lib/ethiocivil-engine";
import { MiniQuizView } from "./MiniQuizView";

interface StudyTabProps {
  selectedUnitId: string;
  completedUnits: string[];
  streakDays: number;
  prefs: StudyPrefsState;
  highlights: StudyHighlight[];
  bookmarks: string[];
  onSelectUnit: (unitId: string) => void;
  onMarkComplete: (unitId: string, quizPct?: number) => void;
  onSetHighlight: (unitId: string, paragraphId: string, color: HighlightColor) => void;
  onRemoveHighlight: (paragraphId: string) => void;
  onToggleBookmark: (unitId: string) => void;
  onAddNote: (unitId: string, title: string, body: string) => void;
}

const SWATCHES: Array<{ color: HighlightColor; bgClass: string; label: string }> = [
  { color: "hl-yellow", bgClass: "bg-swatch-yellow", label: "Yellow highlight" },
  { color: "hl-green", bgClass: "bg-swatch-green", label: "Green highlight" },
  { color: "hl-blue", bgClass: "bg-swatch-blue", label: "Blue highlight" },
  { color: "hl-pink", bgClass: "bg-swatch-pink", label: "Pink highlight" },
];

function BilingualText({
  en,
  am,
  lang,
  inline = false,
}: {
  en: string;
  am: string;
  lang: LanguagePref;
  inline?: boolean;
}) {
  if (lang === "en") return <>{en}</>;
  if (lang === "am") return <>{am}</>;
  if (inline) return <>{`${en} / ${am}`}</>;
  return (
    <>
      {en}
      <span className="mt-0.5 block text-[0.92em] opacity-85">{am}</span>
    </>
  );
}

export function StudyTab({
  selectedUnitId,
  completedUnits,
  streakDays,
  prefs,
  highlights,
  bookmarks,
  onSelectUnit,
  onMarkComplete,
  onSetHighlight,
  onRemoveHighlight,
  onToggleBookmark,
  onAddNote,
}: StudyTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [miniQuizUnitId, setMiniQuizUnitId] = useState<string | null>(null);
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  if (miniQuizUnitId) {
    return (
      <MiniQuizView
        unitId={miniQuizUnitId}
        language={prefs.language}
        onPass={(uid, pct) => onMarkComplete(uid, pct)}
        onExit={() => setMiniQuizUnitId(null)}
      />
    );
  }

  const query = searchQuery.trim().toLowerCase();
  const filteredUnits = FRAMEWORK_UNITS.filter((u) => {
    if (!query) return true;
    const hay = `${u.titleEn} ${u.titleAm} ${u.summaryEn} ${u.summaryAm} ${u.cluster} ${u.paragraphs.map((p) => `${p.en} ${p.am}`).join(" ")}`.toLowerCase();
    return hay.includes(query);
  });

  const currentUnit = FRAMEWORK_UNITS.find((u) => u.id === selectedUnitId) ?? FRAMEWORK_UNITS[0]!;
  const currentIdx = FRAMEWORK_UNITS.findIndex((u) => u.id === currentUnit.id);
  const unlocked = isUnitUnlocked(currentIdx, completedUnits, prefs.quizGateEnabled);
  const isCompleted = completedUnits.includes(currentUnit.id);
  const isBookmarked = bookmarks.includes(currentUnit.id);
  const progressPct = Math.round((completedUnits.length / FRAMEWORK_UNITS.length) * 100);

  function handleSelectUnit(unitId: string, realIdx: number) {
    if (!isUnitUnlocked(realIdx, completedUnits, prefs.quizGateEnabled)) {
      toast.error("Complete the previous unit quiz (>70%) or disable Quiz Gate.");
      return;
    }
    onSelectUnit(unitId);
  }

  function handleNextUnit() {
    const next = FRAMEWORK_UNITS[currentIdx + 1];
    if (!next) return;
    if (!isUnitUnlocked(currentIdx + 1, completedUnits, prefs.quizGateEnabled)) {
      toast.error("Score >70% on this unit quiz to unlock the next unit!");
      return;
    }
    onSelectUnit(next.id);
  }

  function handleCompleteDirect() {
    onMarkComplete(currentUnit.id, 100);
    const next = FRAMEWORK_UNITS[currentIdx + 1];
    if (next) onSelectUnit(next.id);
    toast.success("Section marked complete!");
  }

  function handleNoteSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = noteInputSchema.safeParse({ title: noteTitle, body: noteBody });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please enter note text.");
      return;
    }
    onAddNote(currentUnit.id, parsed.data.title, parsed.data.body);
    setNoteTitle("");
    setNoteBody("");
    setNoteModalOpen(false);
  }

  return (
    <div className="space-y-3">
      <div className="hero-gradient rounded-2xl p-3.5 shadow">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-bold">Framework Mastery • የማዕቀፍ ጥናት</span>
          <span className="font-extrabold text-gold">
            {completedUnits.length}/{FRAMEWORK_UNITS.length} ({progressPct}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-brand-hero-foreground/20">
          <div
            className="h-full rounded-full bg-gold transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10px] text-brand-hero-muted">
          <span className="inline-flex items-center gap-1">
            Goal: {prefs.dailyGoalMin}m/day • <Flame className="h-3 w-3 text-gold" /> {streakDays}d
            streak
          </span>
          <span>Quiz Gate: {prefs.quizGateEnabled ? "ON (>70%)" : "OFF"}</span>
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-2.5">
        <div className="flex items-center gap-2 px-1">
          <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search units, Amharic / English..."
            className="w-full bg-transparent text-xs font-medium focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchQuery("")}
              className="p-0.5 text-danger-text"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="scroll-thin flex gap-1.5 overflow-x-auto pb-1">
          {filteredUnits.map((u) => {
            const realIdx = FRAMEWORK_UNITS.findIndex((item) => item.id === u.id);
            const canOpen = isUnitUnlocked(realIdx, completedUnits, prefs.quizGateEnabled);
            const done = completedUnits.includes(u.id);
            const active = u.id === currentUnit.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => handleSelectUnit(u.id, realIdx)}
                className={`flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : canOpen
                      ? "border-border bg-surface-muted text-foreground hover:border-primary/60"
                      : "border-border bg-surface-muted text-muted-foreground opacity-55"
                }`}
              >
                {done ? (
                  <Check className="h-3 w-3" />
                ) : canOpen ? (
                  <FileText className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                <span>
                  {u.order}. {u.cluster.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <article
        className="space-y-3 rounded-3xl border border-border bg-card p-4 shadow-sm"
        style={{ fontSize: `${prefs.fontSize}px` }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="mb-1 inline-block rounded-full bg-gold-soft px-2 py-0.5 text-[10px] font-extrabold text-gold-text uppercase">
              <BilingualText
                en={currentUnit.partEn}
                am={currentUnit.partAm}
                lang={prefs.language}
                inline
              />
            </span>
            <h2 className="text-base leading-snug font-extrabold">
              <BilingualText en={currentUnit.titleEn} am={currentUnit.titleAm} lang={prefs.language} />
            </h2>
          </div>
          <button
            type="button"
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark unit"}
            onClick={() => onToggleBookmark(currentUnit.id)}
            className={`shrink-0 rounded-xl border p-2 transition ${
              isBookmarked
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-surface-muted text-foreground"
            }`}
          >
            <Bookmark className="h-4 w-4" fill={isBookmarked ? "currentColor" : "none"} />
          </button>
        </div>

        {!unlocked ? (
          <div className="space-y-2 rounded-2xl border border-gold/40 bg-gold-soft p-4 text-xs">
            <div className="flex items-center gap-1.5 font-extrabold text-gold-text">
              <Lock className="h-3.5 w-3.5" /> Unit Locked by Quiz Gate (&gt;70% Required)
            </div>
            <p className="text-muted-foreground">
              Complete the previous unit&apos;s 4-question mini-quiz with at least 75% (3/4) to
              unlock this section, or disable Quiz Gate in Setup/Profile.
            </p>
            {FRAMEWORK_UNITS[currentIdx - 1] && (
              <button
                type="button"
                onClick={() => setMiniQuizUnitId(FRAMEWORK_UNITS[currentIdx - 1]!.id)}
                className="rounded-xl bg-primary px-3.5 py-2 font-bold text-primary-foreground"
              >
                Take Previous Unit Quiz
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="rounded-2xl bg-surface-muted p-3 text-xs leading-relaxed">
              <div className="mb-0.5 font-bold text-primary">Key Focus / ዋና ትኩረት</div>
              <div>
                <BilingualText
                  en={currentUnit.summaryEn}
                  am={currentUnit.summaryAm}
                  lang={prefs.language}
                />
              </div>
            </div>

            <div className="space-y-3 leading-relaxed">
              {currentUnit.paragraphs.map((p) => {
                const existingHl = highlights.find((h) => h.paragraphId === p.id);
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-transparent p-2.5 transition hover:border-primary/25"
                  >
                    <p className={existingHl?.color ?? ""}>
                      <BilingualText en={p.en} am={p.am} lang={prefs.language} />
                    </p>
                    <div className="mt-1.5 flex items-center justify-between border-t border-border/60 pt-1.5 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="text-muted-foreground">Highlight:</span>
                        {SWATCHES.map((sw) => (
                          <button
                            key={sw.color}
                            type="button"
                            aria-label={sw.label}
                            onClick={() => onSetHighlight(currentUnit.id, p.id, sw.color)}
                            className={`h-4 w-4 rounded-full border border-foreground/20 transition ${sw.bgClass} ${
                              existingHl?.color === sw.color
                                ? "scale-110 ring-2 ring-primary ring-offset-1"
                                : ""
                            }`}
                          />
                        ))}
                        {existingHl && (
                          <button
                            type="button"
                            onClick={() => onRemoveHighlight(p.id)}
                            className="ml-1 text-[10px] font-bold text-danger-text"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setNoteModalOpen(true)}
                        className="inline-flex items-center gap-0.5 font-bold text-primary"
                      >
                        <Plus className="h-3 w-3" /> Note
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => {
                  const prev = FRAMEWORK_UNITS[currentIdx - 1];
                  if (prev) onSelectUnit(prev.id);
                }}
                className="rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-xs font-bold disabled:opacity-35"
              >
                ← Prev
              </button>

              {prefs.quizGateEnabled ? (
                <button
                  type="button"
                  onClick={() => setMiniQuizUnitId(currentUnit.id)}
                  className="flex-1 rounded-xl bg-primary px-3 py-2.5 text-xs font-extrabold text-primary-foreground shadow transition hover:opacity-95"
                >
                  {isCompleted ? "Retake Unit Quiz (4 Qs)" : "Complete & Take 4-Q Quiz"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCompleteDirect}
                  className="flex-1 rounded-xl bg-primary px-3 py-2.5 text-xs font-extrabold text-primary-foreground shadow transition hover:opacity-95"
                >
                  {isCompleted ? "Completed (Next →)" : "Mark Section Complete →"}
                </button>
              )}

              <button
                type="button"
                disabled={currentIdx === FRAMEWORK_UNITS.length - 1}
                onClick={handleNextUnit}
                className="rounded-xl border border-border bg-surface-muted px-3 py-2.5 text-xs font-bold disabled:opacity-35"
              >
                Next →
              </button>
            </div>
          </>
        )}
      </article>

      {noteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNoteModalOpen(false);
          }}
        >
          <form
            onSubmit={handleNoteSubmit}
            className="w-full max-w-[410px] space-y-3 rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl"
          >
            <div>
              <h3 className="text-base font-extrabold">Add Study Note / ማስታወሻ ጨምር</h3>
              <p className="text-[11px] text-muted-foreground">{currentUnit.titleEn}</p>
            </div>
            <input
              type="text"
              maxLength={160}
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title (e.g., Key takeaway)"
              className="w-full rounded-xl border border-input bg-surface-app px-3 py-2 text-xs font-semibold focus:border-primary focus:outline-none"
            />
            <textarea
              rows={3}
              maxLength={4000}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Write your study note or reflection..."
              className="w-full rounded-xl border border-input bg-surface-app px-3 py-2 text-xs focus:border-primary focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNoteModalOpen(false)}
                className="flex-1 rounded-xl border border-border bg-surface-muted py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
              >
                Save Note
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}