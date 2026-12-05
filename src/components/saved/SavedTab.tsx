import { useState } from "react";
import { Bookmark, Highlighter, NotebookPen } from "lucide-react";
import { FRAMEWORK_UNITS } from "@/data/framework";
import type { StudyHighlight, StudyNote } from "@/hooks/use-ethiocivil-store";

interface SavedTabProps {
  highlights: StudyHighlight[];
  bookmarks: string[];
  notes: StudyNote[];
  onRemoveHighlight: (paragraphId: string) => void;
  onDeleteNote: (noteId: string) => void;
  onJumpToUnit: (unitId: string) => void;
}

type SavedSubTab = "highlights" | "bookmarks" | "notes";

export function SavedTab({
  highlights,
  bookmarks,
  notes,
  onRemoveHighlight,
  onDeleteNote,
  onJumpToUnit,
}: SavedTabProps) {
  const [subTab, setSubTab] = useState<SavedSubTab>("highlights");

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-border bg-card p-3">
        <h2 className="mb-2 text-sm font-extrabold">Saved Study Items / የተቀመጡ ማስታወሻዎች</h2>
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab("highlights")}
            className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold transition ${
              subTab === "highlights"
                ? "bg-primary text-primary-foreground"
                : "bg-surface-muted text-foreground"
            }`}
          >
            <Highlighter className="h-3.5 w-3.5" /> ({highlights.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("bookmarks")}
            className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold transition ${
              subTab === "bookmarks"
                ? "bg-primary text-primary-foreground"
                : "bg-surface-muted text-foreground"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" /> ({bookmarks.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("notes")}
            className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold transition ${
              subTab === "notes"
                ? "bg-primary text-primary-foreground"
                : "bg-surface-muted text-foreground"
            }`}
          >
            <NotebookPen className="h-3.5 w-3.5" /> ({notes.length})
          </button>
        </div>
      </div>

      {subTab === "highlights" && (
        <div className="space-y-2.5">
          {highlights.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-5 text-center text-xs text-muted-foreground">
              No highlights yet. Highlight text inside any Study unit.
            </div>
          ) : (
            highlights.map((h) => {
              const unit = FRAMEWORK_UNITS.find((u) => u.id === h.unitId);
              const para = unit?.paragraphs.find((p) => p.id === h.paragraphId);
              return (
                <div key={h.id} className="space-y-2 rounded-2xl border border-border bg-card p-3.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-primary">{unit?.titleEn ?? h.unitId}</span>
                    <button
                      type="button"
                      onClick={() => onRemoveHighlight(h.paragraphId)}
                      className="shrink-0 font-bold text-danger-text"
                    >
                      Remove
                    </button>
                  </div>
                  <p className={`text-xs leading-relaxed ${h.color}`}>{para?.en ?? ""}</p>
                  <button
                    type="button"
                    onClick={() => onJumpToUnit(h.unitId)}
                    className="text-[11px] font-bold underline"
                  >
                    Open in Reader →
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === "bookmarks" && (
        <div className="space-y-2.5">
          {bookmarks.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-5 text-center text-xs text-muted-foreground">
              No bookmarked units yet.
            </div>
          ) : (
            bookmarks.map((uid) => {
              const unit = FRAMEWORK_UNITS.find((u) => u.id === uid);
              if (!unit) return null;
              return (
                <div
                  key={uid}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3.5"
                >
                  <div>
                    <div className="text-xs font-extrabold">{unit.titleEn}</div>
                    <div className="text-[11px] text-muted-foreground">{unit.titleAm}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToUnit(unit.id)}
                    className="shrink-0 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
                  >
                    Read
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === "notes" && (
        <div className="space-y-2.5">
          {notes.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-5 text-center text-xs text-muted-foreground">
              No personal notes yet. Tap &quot;+ Note&quot; in the Study reader.
            </div>
          ) : (
            notes.map((n) => {
              const unit = FRAMEWORK_UNITS.find((u) => u.id === n.unitId);
              return (
                <div key={n.id} className="space-y-1.5 rounded-2xl border border-border bg-card p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold">{n.title}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      className="shrink-0 text-[11px] font-bold text-danger-text"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">{n.body}</p>
                  <div className="flex items-center justify-between pt-1 text-[10px] text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => onJumpToUnit(n.unitId)}
                      className="text-left underline"
                    >
                      {unit?.titleEn ?? n.unitId}
                    </button>
                    <span>{n.updatedAt}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}