import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BookOpen,
  Bookmark,
  ClipboardCheck,
  Download,
  SlidersHorizontal,
  User,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { FRAMEWORK_UNITS, type ActiveTab } from "@/data/framework";
import { isUnitUnlocked } from "@/lib/ethiocivil-engine";
import { useEthioCivilStore } from "@/hooks/use-ethiocivil-store";
import { useBackButton } from "@/hooks/use-back-button";
import { OnboardingView } from "@/components/auth/OnboardingView";
import markAsset from "@/assets/ethio-mark.webp.asset.json";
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
      { title: "EthioCompetence / የሲቪል ሰርቪስ ብቃት" },
      {
        name: "description",
        content:
          "Amharic & English study guide, unit checks, and practice exams for all 16 FDRE Civil Service Behavioral Competency units.",
      },
      {
        property: "og:title",
        content: "EthioCompetence / የሲቪል ሰርቪስ ብቃት",
      },
      {
        property: "og:description",
        content:
          "Amharic & English study guide, unit checks, and practice exams for the Ethiopian Civil Service Behavioral Competency Framework.",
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
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setIsOnline(navigator.onLine);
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
      toast.success("EthioCompetence installed!");
    }
  }

  function handleJumpToUnit(unitId: string) {
    const idx = FRAMEWORK_UNITS.findIndex((u) => u.id === unitId);
    if (
      idx >= 0 &&
      !isUnitUnlocked(idx, store.state.user.completedUnits, store.state.prefs.quizGateEnabled)
    ) {
      toast.error("Pass the previous unit check first, or turn off unit checks in Profile.");
      return;
    }
    store.selectUnit(unitId);
    store.updateState((prev) => ({ ...prev, activeTab: "study" }));
  }

  useBackButton({
    isHome: !store.state.onboarded || store.state.activeTab === "study",
    onGoHome: () => store.updateState((prev) => ({ ...prev, activeTab: "study" })),
    onWarnExit: () =>
      toast(
        store.state.prefs.language === "am" ? "ለመውጣት እንደገና ተመለስን ይጫኑ" : "Press back again to exit",
        { duration: 2000 },
      ),
  });

  const themeClass =
    store.state.prefs.theme === "dark"
      ? "theme-dark dark"
      : store.state.prefs.theme === "sepia"
        ? "theme-sepia"
        : "theme-light";

  const lang = store.state.prefs.language;
  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof BookOpen }> = [
    { id: "study", label: lang === "am" ? "ጥናት" : "Study", icon: BookOpen },
    { id: "exam", label: lang === "am" ? "ፈተና" : "Exam", icon: ClipboardCheck },
    { id: "saved", label: lang === "am" ? "የተቀመጡ" : "Saved", icon: Bookmark },
    { id: "profile", label: lang === "am" ? "መገለጫ" : "Profile", icon: User },
  ];

  const activeTitle = !store.state.onboarded
    ? "EthioCompetence"
    : store.state.activeTab === "study"
      ? lang === "am"
        ? "ጥናት"
        : "Study"
      : store.state.activeTab === "exam"
        ? lang === "am"
          ? "ፈተና"
          : "Exam"
        : store.state.activeTab === "saved"
          ? lang === "am"
            ? "የተቀመጡ"
            : "Saved"
          : lang === "am"
            ? "መገለጫ"
            : "Profile";

  return (
    <div className="android-backdrop flex w-full justify-center sm:py-4">
      <div
        className={`android-shell ${themeClass} relative flex h-[100dvh] w-full flex-col overflow-hidden sm:h-[calc(100dvh-2rem)] sm:max-w-[480px] sm:rounded-2xl sm:border sm:border-border sm:shadow-lg`}
      >
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border/70 bg-card px-4">
          <div className="flex items-center gap-2.5">
            <img
              src={markAsset.url}
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 shrink-0 object-contain"
            />
            <span className="text-[15px] font-bold tracking-tight">{activeTitle}</span>
          </div>
          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2 py-0.5 text-[11px] font-medium text-gold-text">
                <WifiOff className="h-3 w-3" /> Offline
              </span>
            )}
            {installPrompt && (
              <button
                type="button"
                onClick={() => void handleInstallPwa()}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-muted px-2.5 py-1 text-xs font-medium text-foreground"
              >
                <Download className="h-3 w-3" /> Install
              </button>
            )}
            {store.state.onboarded && (
              <button
                type="button"
                aria-label="Study preferences"
                onClick={() => store.openWizard(2)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-surface-muted hover:text-foreground"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            )}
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
              examConfig={store.state.examConfig}
              examSession={store.state.examSession}
              lastExamResult={store.state.lastExamResult}
              examHistory={store.state.examHistory}
              onUpdateConfig={store.updateExamConfig}
              onUpdateSession={(sess) =>
                store.updateState((prev) => ({ ...prev, examSession: sess }))
              }
              onFinishExam={(res, examLang, mode) =>
                void store.recordExamResult(res, examLang, mode)
              }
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
              onOpenWizard={store.openWizard}
              onSignOut={store.signOut}
            />
          )}
        </main>

        {store.state.onboarded && (
          <nav
            aria-label="Primary navigation"
            className="safe-bottom grid shrink-0 grid-cols-4 border-t border-border bg-card px-2 pt-1.5"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = store.state.activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => store.updateState((prev) => ({ ...prev, activeTab: item.id }))}
                  className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-medium transition ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className={`flex h-7 w-14 items-center justify-center rounded-full transition ${
                      active ? "bg-accent text-primary" : ""
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.25 : 1.75} />
                  </span>
                  <span className={active ? "font-semibold" : ""}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
}
