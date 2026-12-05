import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  Bookmark,
  ClipboardCheck,
  Download,
  Settings2,
  User,
  Wifi,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { FRAMEWORK_UNITS, type ActiveTab } from "@/data/framework";
import { isUnitUnlocked } from "@/lib/ethiocivil-engine";
import { useEthioCivilStore } from "@/hooks/use-ethiocivil-store";
import { OnboardingView } from "@/components/auth/OnboardingView";
import { StudyTab } from "@/components/study/StudyTab";
import { ExamTab } from "@/components/exam/ExamTab";
import { SavedTab } from "@/components/saved/SavedTab";
import { ProfileTab } from "@/components/profile/ProfileTab";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EthioCivil Prep / የሲቪል ሰርቪስ ብቃት — Android Study & Exam App" },
      {
        name: "description",
        content:
          "Master all 16 FDRE Civil Service Behavioral Competency Framework units in Amharic & English with >70% gated quizzes and tier-based mock exams.",
      },
      {
        property: "og:title",
        content: "EthioCivil Prep / የሲቪል ሰርቪስ ብቃት",
      },
      {
        property: "og:description",
        content:
          "Bilingual Amharic & English study reader, unit quizzes, and mock exams for Ethiopian Civil Service behavioral competency readiness.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: EthioCivilApp,
});

function EthioCivilApp() {
  const store = useEthioCivilStore();
  const [isOnline, setIsOnline] = useState(true);
  const [eatClock, setEatClock] = useState("EAT");
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Africa/Addis_Ababa",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setEatClock(`${formatted} EAT`);
      } catch {
        setEatClock("EAT");
      }
    };
    updateClock();
    const clockTimer = window.setInterval(updateClock, 30_000);

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    return () => {
      window.clearInterval(clockTimer);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  async function handleInstallPwa() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
      toast.success("EthioCivil Prep installed!");
    }
  }

  function handleJumpToUnit(unitId: string) {
    const idx = FRAMEWORK_UNITS.findIndex((u) => u.id === unitId);
    if (
      idx >= 0 &&
      !isUnitUnlocked(idx, store.state.user.completedUnits, store.state.prefs.quizGateEnabled)
    ) {
      toast.error("Unlock previous unit quiz first or disable Quiz Gate.");
      return;
    }
    store.selectUnit(unitId);
    store.updateState((prev) => ({ ...prev, activeTab: "study" }));
  }

  const themeClass =
    store.state.prefs.theme === "dark"
      ? "theme-dark dark"
      : store.state.prefs.theme === "sepia"
        ? "theme-sepia"
        : "theme-light";

  const lang = store.state.prefs.language;
  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof BookOpen }> = [
    { id: "study", label: lang === "am" ? "ጥናት" : lang === "en" ? "Study" : "Study/ጥናት", icon: BookOpen },
    { id: "exam", label: lang === "am" ? "ፈተና" : lang === "en" ? "Exam" : "Exam/ፈተና", icon: ClipboardCheck },
    { id: "saved", label: lang === "am" ? "የተቀመጡ" : "Saved", icon: Bookmark },
    { id: "profile", label: lang === "am" ? "መገለጫ" : "Profile", icon: User },
  ];

  return (
    <div className="android-backdrop flex w-full items-center justify-center sm:p-4">
      <div
        className={`android-shell ${themeClass} relative flex h-[100dvh] w-full flex-col overflow-hidden sm:h-[min(880px,94dvh)] sm:max-w-[430px] sm:rounded-[34px] sm:border sm:border-border/60 sm:shadow-2xl`}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-border/60 bg-card/85 px-4 py-2.5 text-[11px] font-semibold backdrop-blur">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary text-[10px] font-extrabold text-primary-foreground">
              ብቃት
            </span>
            <span className="font-extrabold tracking-tight">EthioCivil Prep</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            {installPrompt && (
              <button
                type="button"
                onClick={() => void handleInstallPwa()}
                className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-bold text-success-text"
              >
                <Download className="h-3 w-3" /> Install
              </button>
            )}
            <span className="inline-flex items-center gap-1 text-[10px]">
              {isOnline ? (
                <Wifi className="h-3 w-3 text-success-text" />
              ) : (
                <WifiOff className="h-3 w-3 text-gold-text" />
              )}
              <span>{eatClock}</span>
            </span>
          </div>
        </header>

        <main className="scroll-thin flex-1 overflow-y-auto px-4 pt-3 pb-24">
          {!store.state.onboarded ? (
            <OnboardingView
              step={store.wizardStep}
              isSignedIn={Boolean(store.authUser)}
              prefs={store.state.prefs}
              onSetStep={store.setWizardStep}
              onUpdatePrefs={store.updatePrefs}
              onContinueGuest={store.continueAsGuest}
              onFinish={store.finishOnboarding}
            />
          ) : store.state.activeTab === "study" ? (
            <StudyTab
              selectedUnitId={store.state.selectedUnitId}
              completedUnits={store.state.user.completedUnits}
              streakDays={store.state.user.streakDays}
              prefs={store.state.prefs}
              highlights={store.state.highlights}
              bookmarks={store.state.bookmarks}
              onSelectUnit={store.selectUnit}
              onMarkComplete={(uid, pct) => void store.markUnitComplete(uid, pct)}
              onSetHighlight={(uid, pid, color) => void store.setHighlight(uid, pid, color)}
              onRemoveHighlight={(pid) => void store.removeHighlight(pid)}
              onToggleBookmark={(uid) => void store.toggleBookmark(uid)}
              onAddNote={(uid, title, body) => void store.addNote(uid, title, body)}
            />
          ) : store.state.activeTab === "exam" ? (
            <ExamTab
              isPremium={store.state.user.isPremium}
              isSignedIn={Boolean(store.authUser)}
              examConfig={store.state.examConfig}
              examSession={store.state.examSession}
              lastExamResult={store.state.lastExamResult}
              examHistory={store.state.examHistory}
              onUpdateConfig={store.updateExamConfig}
              onUpdateSession={(sess) =>
                store.updateState((prev) => ({ ...prev, examSession: sess }))
              }
              onFinishExam={(res, examLang, mode) => void store.recordExamResult(res, examLang, mode)}
              onUnlockPremium={store.unlockPremiumDemo}
            />
          ) : store.state.activeTab === "saved" ? (
            <SavedTab
              highlights={store.state.highlights}
              bookmarks={store.state.bookmarks}
              notes={store.state.notes}
              onRemoveHighlight={(pid) => void store.removeHighlight(pid)}
              onDeleteNote={(nid) => void store.deleteNote(nid)}
              onJumpToUnit={handleJumpToUnit}
            />
          ) : (
            <ProfileTab
              user={store.state.user}
              prefs={store.state.prefs}
              isSignedIn={Boolean(store.authUser)}
              userEmail={store.authUser?.email ?? null}
              canInstallPwa={Boolean(installPrompt)}
              onInstallPwa={() => void handleInstallPwa()}
              onUpdatePrefs={store.updatePrefs}
              onSaveProfile={store.saveProfileEdit}
              onSendSupport={store.sendSupportMessage}
              onUnlockPremium={store.unlockPremiumDemo}
              onOpenWizard={store.openWizard}
              onSignOut={store.signOut}
            />
          )}
        </main>

        {store.state.onboarded && (
          <nav
            aria-label="Primary navigation"
            className="safe-bottom grid shrink-0 grid-cols-5 gap-1 border-t border-border bg-card px-2 pt-1.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = store.state.activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => store.updateState((prev) => ({ ...prev, activeTab: item.id }))}
                  className={`flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-semibold transition ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="mb-0.5 h-4 w-4" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => store.openWizard(2)}
              className="flex flex-col items-center justify-center rounded-2xl py-1.5 text-[10px] font-semibold text-gold-text transition hover:bg-gold-soft/60"
            >
              <Settings2 className="mb-0.5 h-4 w-4" />
              <span>{lang === "am" ? "ምርጫ" : "Setup"}</span>
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
