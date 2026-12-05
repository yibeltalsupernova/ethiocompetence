import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
import type {
  ActiveTab,
  DailyGoalMin,
  ExamMode,
  ExamQuestionCount,
  HighlightColor,
  JobTier,
  LanguagePref,
  ReaderTheme,
} from "@/data/framework";
import {
  clampFontSize,
  type ClusterScore,
  type ExamQuestionInstance,
  type ExamResultSummary,
} from "@/lib/ethiocivil-engine";
import { verifyDemoPaymentFn } from "@/lib/ethiocivil-server";

export interface StudyHighlight {
  id: string;
  unitId: string;
  paragraphId: string;
  color: HighlightColor;
  note: string;
}

export interface StudyNote {
  id: string;
  unitId: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface ExamConfig {
  jobTier: JobTier;
  questionCount: ExamQuestionCount;
  lang: LanguagePref;
  mode: ExamMode;
}

export interface ActiveExamSession {
  jobTier: JobTier;
  lang: LanguagePref;
  mode: ExamMode;
  questions: ExamQuestionInstance[];
  currentIdx: number;
  answers: Record<number, number>;
  flagged: number[];
  remainingSec: number;
}

export interface UserProfileState {
  name: string;
  nameAm: string;
  phone: string;
  institution: string;
  authMethod: string;
  isPremium: boolean;
  streakDays: number;
  completedUnits: string[];
}

export interface StudyPrefsState {
  language: LanguagePref;
  dailyGoalMin: DailyGoalMin;
  theme: ReaderTheme;
  fontSize: number;
  quizGateEnabled: boolean;
}

export interface EthioCivilState {
  onboarded: boolean;
  user: UserProfileState;
  prefs: StudyPrefsState;
  activeTab: ActiveTab;
  selectedUnitId: string;
  highlights: StudyHighlight[];
  bookmarks: string[];
  notes: StudyNote[];
  examConfig: ExamConfig;
  examSession: ActiveExamSession | null;
  lastExamResult: ExamResultSummary | null;
  examHistory: ExamResultSummary[];
  supportMessages: Array<{ id: string; msg: string; at: string }>;
}

const STORAGE_KEY = "ethiocivil_prep_android_v2";

export const INITIAL_STATE: EthioCivilState = {
  onboarded: false,
  user: {
    name: "Guest learner",
    nameAm: "እንግዳ ተማሪ",
    phone: "",
    institution: "Public Service",
    authMethod: "Offline",
    isPremium: false,
    streakDays: 1,
    completedUnits: ["p1-u1"],
  },
  prefs: {
    language: "bilingual",
    dailyGoalMin: 30,
    theme: "light",
    fontSize: 15,
    quizGateEnabled: true,
  },
  activeTab: "study",
  selectedUnitId: "p1-u1",
  highlights: [
    {
      id: "hl-init-1",
      unitId: "p1-u1",
      paragraphId: "p1-u1-2",
      color: "hl-green",
      note: "Core triad: Knowledge + Skills + Observable Behavior",
    },
  ],
  bookmarks: ["p1-u1", "c1-u1"],
  notes: [
    {
      id: "note-init-1",
      unitId: "c1-u1",
      title: "Conflict of Interest & Gifts",
      body: "Always disclose family/financial ties early and document decisions in public procurement or licensing.",
      updatedAt: "Today",
    },
  ],
  examConfig: {
    jobTier: "Professional",
    questionCount: 10,
    lang: "bilingual",
    mode: "practice",
  },
  examSession: null,
  lastExamResult: null,
  examHistory: [],
  supportMessages: [],
};

function readLocalState(): EthioCivilState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<EthioCivilState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      user: { ...INITIAL_STATE.user, ...(parsed.user ?? {}) },
      prefs: {
        ...INITIAL_STATE.prefs,
        ...(parsed.prefs ?? {}),
        fontSize: clampFontSize(parsed.prefs?.fontSize ?? INITIAL_STATE.prefs.fontSize),
      },
      examConfig: { ...INITIAL_STATE.examConfig, ...(parsed.examConfig ?? {}) },
    };
  } catch {
    return INITIAL_STATE;
  }
}

function writeLocalState(next: EthioCivilState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage quota or private browsing
  }
}

export function useEthioCivilStore() {
  const queryClient = useQueryClient();
  const verifyDemoPayment = useServerFn(verifyDemoPaymentFn);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);
  const [state, setState] = useState<EthioCivilState>(INITIAL_STATE);

  const updateState = useCallback((updater: (prev: EthioCivilState) => EthioCivilState) => {
    setState((prev) => {
      const next = updater(prev);
      writeLocalState(next);
      return next;
    });
  }, []);

  const loadCloudState = useCallback(async (user: User) => {
    setCloudLoading(true);
    try {
      const [profileRes, progressRes, hlRes, bmRes, notesRes, examsRes, supportRes] =
        await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("unit_progress").select("unit_id, completed").eq("user_id", user.id),
          supabase
            .from("study_highlights")
            .select("id, unit_id, paragraph_id, color, note")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(200),
          supabase
            .from("study_bookmarks")
            .select("unit_id")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(100),
          supabase
            .from("study_notes")
            .select("id, unit_id, title, body, updated_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(200),
          supabase
            .from("exam_attempts")
            .select("id, job_tier, correct_count, total_questions, score_pct, cluster_stats, completed_at")
            .eq("user_id", user.id)
            .order("completed_at", { ascending: false })
            .limit(20),
          supabase
            .from("support_messages")
            .select("id, message, created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(30),
        ]);

      const profile = profileRes.data;
      if (!profile) {
        const fallbackName =
          (user.user_metadata?.["full_name"] as string | undefined) ||
          user.email?.split("@")[0] ||
          "Civil Servant";
        await supabase.from("profiles").insert({
          id: user.id,
          full_name: fallbackName.slice(0, 120),
          auth_method: user.app_metadata?.["provider"]
            ? String(user.app_metadata["provider"])
            : "Email",
        });
      }

      const completedUnits = (progressRes.data ?? [])
        .filter((r) => r.completed)
        .map((r) => r.unit_id);
      const examHistory: ExamResultSummary[] = (examsRes.data ?? []).map((row) => {
        const rawStats = row.cluster_stats;
        const clusterStats: Record<string, ClusterScore> = {};
        if (rawStats && typeof rawStats === "object" && !Array.isArray(rawStats)) {
          for (const [k, v] of Object.entries(rawStats)) {
            if (
              v &&
              typeof v === "object" &&
              !Array.isArray(v) &&
              typeof v["right"] === "number" &&
              typeof v["total"] === "number"
            ) {
              clusterStats[k] = { right: v["right"], total: v["total"] };
            }
          }
        }
        return {
          id: row.id,
          jobTier: row.job_tier as JobTier,
          correct: row.correct_count,
          total: row.total_questions,
          scorePct: row.score_pct,
          clusterStats,
          completedAt: row.completed_at,
        };
      });

      setState((prev) => ({
        ...prev,
        onboarded: profile?.onboarded ?? false,
        selectedUnitId: profile?.selected_unit_id ?? "p1-u1",
        user: {
          name: profile?.full_name ?? user.email ?? "Civil Servant",
          nameAm: profile?.full_name_am ?? "የመንግስት ሠራተኛ",
          phone: profile?.phone ?? "",
          institution: profile?.institution ?? "FDRE Civil Service / Public Sector",
          authMethod: profile?.auth_method ?? "Cloud Account",
          isPremium: profile?.is_premium ?? false,
          streakDays: profile?.streak_days ?? 1,
          completedUnits,
        },
        prefs: {
          language: (profile?.pref_language as LanguagePref | undefined) ?? "bilingual",
          dailyGoalMin: (profile?.pref_daily_goal_min as DailyGoalMin | undefined) ?? 30,
          theme: (profile?.pref_theme as ReaderTheme | undefined) ?? "light",
          fontSize: clampFontSize(profile?.pref_font_size ?? 15),
          quizGateEnabled: profile?.pref_quiz_gate_enabled ?? true,
        },
        examConfig: {
          jobTier: (profile?.exam_job_tier as JobTier | undefined) ?? "Professional",
          questionCount: (profile?.exam_question_count as ExamQuestionCount | undefined) ?? 10,
          lang: (profile?.exam_lang as LanguagePref | undefined) ?? "bilingual",
          mode: (profile?.exam_mode as ExamMode | undefined) ?? "practice",
        },
        highlights: (hlRes.data ?? []).map((h) => ({
          id: h.id,
          unitId: h.unit_id,
          paragraphId: h.paragraph_id,
          color: h.color as HighlightColor,
          note: h.note,
        })),
        bookmarks: (bmRes.data ?? []).map((b) => b.unit_id),
        notes: (notesRes.data ?? []).map((n) => ({
          id: n.id,
          unitId: n.unit_id,
          title: n.title,
          body: n.body,
          updatedAt: new Date(n.updated_at).toLocaleDateString(),
        })),
        lastExamResult: examHistory[0] ?? null,
        examHistory,
        supportMessages: (supportRes.data ?? []).map((m) => ({
          id: m.id,
          msg: m.message,
          at: new Date(m.created_at).toLocaleString(),
        })),
      }));

      if (!profile?.onboarded) {
        setWizardStep(2);
      }
    } finally {
      setCloudLoading(false);
    }
  }, []);

  useEffect(() => {
    setState(readLocalState());
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setAuthUser(data.user ?? null);
      setAuthReady(true);
      if (data.user) {
        void loadCloudState(data.user);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      const u = session?.user ?? null;
      setAuthUser(u);
      if (u) {
        void loadCloudState(u);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadCloudState]);

  const syncProfilePatch = useCallback(
    async (patch: ProfileUpdate) => {
      if (!authUser) return;
      const { error } = await supabase.from("profiles").update(patch).eq("id", authUser.id);
      if (error) {
        toast.error("Could not sync settings to cloud.");
      }
    },
    [authUser],
  );

  const updatePrefs = useCallback(
    (partial: Partial<StudyPrefsState>) => {
      updateState((prev) => ({
        ...prev,
        prefs: {
          ...prev.prefs,
          ...partial,
          fontSize: clampFontSize(partial.fontSize ?? prev.prefs.fontSize),
        },
      }));
      const dbPatch: ProfileUpdate = {};
      if (partial.language !== undefined) dbPatch.pref_language = partial.language;
      if (partial.dailyGoalMin !== undefined) dbPatch.pref_daily_goal_min = partial.dailyGoalMin;
      if (partial.theme !== undefined) dbPatch.pref_theme = partial.theme;
      if (partial.fontSize !== undefined) dbPatch.pref_font_size = clampFontSize(partial.fontSize);
      if (partial.quizGateEnabled !== undefined) {
        dbPatch.pref_quiz_gate_enabled = partial.quizGateEnabled;
      }
      void syncProfilePatch(dbPatch);
    },
    [syncProfilePatch, updateState],
  );

  const updateExamConfig = useCallback(
    (partial: Partial<ExamConfig>) => {
      updateState((prev) => ({
        ...prev,
        examConfig: { ...prev.examConfig, ...partial },
      }));
      const dbPatch: ProfileUpdate = {};
      if (partial.jobTier !== undefined) dbPatch.exam_job_tier = partial.jobTier;
      if (partial.questionCount !== undefined) dbPatch.exam_question_count = partial.questionCount;
      if (partial.lang !== undefined) dbPatch.exam_lang = partial.lang;
      if (partial.mode !== undefined) dbPatch.exam_mode = partial.mode;
      void syncProfilePatch(dbPatch);
    },
    [syncProfilePatch, updateState],
  );

  const selectUnit = useCallback(
    (unitId: string) => {
      updateState((prev) => ({ ...prev, selectedUnitId: unitId }));
      void syncProfilePatch({ selected_unit_id: unitId });
    },
    [syncProfilePatch, updateState],
  );

  const markUnitComplete = useCallback(
    async (unitId: string, quizPct = 100) => {
      updateState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          completedUnits: prev.user.completedUnits.includes(unitId)
            ? prev.user.completedUnits
            : [...prev.user.completedUnits, unitId],
        },
      }));
      if (authUser) {
        await supabase.from("unit_progress").upsert(
          {
            user_id: authUser.id,
            unit_id: unitId,
            completed: true,
            best_quiz_pct: quizPct,
          },
          { onConflict: "user_id,unit_id" },
        );
      }
    },
    [authUser, updateState],
  );

  const setHighlight = useCallback(
    async (unitId: string, paragraphId: string, color: HighlightColor) => {
      const localId = `hl-${Date.now()}`;
      updateState((prev) => ({
        ...prev,
        highlights: [
          { id: localId, unitId, paragraphId, color, note: "" },
          ...prev.highlights.filter((h) => h.paragraphId !== paragraphId),
        ],
      }));
      if (authUser) {
        await supabase.from("study_highlights").upsert(
          { user_id: authUser.id, unit_id: unitId, paragraph_id: paragraphId, color, note: "" },
          { onConflict: "user_id,paragraph_id" },
        );
      }
      toast.success("Highlight saved");
    },
    [authUser, updateState],
  );

  const removeHighlight = useCallback(
    async (paragraphId: string) => {
      updateState((prev) => ({
        ...prev,
        highlights: prev.highlights.filter((h) => h.paragraphId !== paragraphId),
      }));
      if (authUser) {
        await supabase
          .from("study_highlights")
          .delete()
          .eq("user_id", authUser.id)
          .eq("paragraph_id", paragraphId);
      }
      toast.success("Highlight removed");
    },
    [authUser, updateState],
  );

  const toggleBookmark = useCallback(
    async (unitId: string) => {
      const exists = state.bookmarks.includes(unitId);
      updateState((prev) => ({
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== unitId)
          : [unitId, ...prev.bookmarks],
      }));
      if (authUser) {
        if (exists) {
          await supabase
            .from("study_bookmarks")
            .delete()
            .eq("user_id", authUser.id)
            .eq("unit_id", unitId);
        } else {
          await supabase
            .from("study_bookmarks")
            .upsert({ user_id: authUser.id, unit_id: unitId }, { onConflict: "user_id,unit_id" });
        }
      }
      toast.success(exists ? "Bookmark removed" : "Unit bookmarked");
    },
    [authUser, state.bookmarks, updateState],
  );

  const addNote = useCallback(
    async (unitId: string, title: string, body: string) => {
      const tempId = `note-${Date.now()}`;
      const updatedAt = new Date().toLocaleDateString();
      updateState((prev) => ({
        ...prev,
        notes: [{ id: tempId, unitId, title, body, updatedAt }, ...prev.notes],
      }));
      if (authUser) {
        const { data } = await supabase
          .from("study_notes")
          .insert({ user_id: authUser.id, unit_id: unitId, title, body })
          .select("id")
          .single();
        if (data?.id) {
          updateState((prev) => ({
            ...prev,
            notes: prev.notes.map((n) => (n.id === tempId ? { ...n, id: data.id } : n)),
          }));
        }
      }
      toast.success("Study note saved!");
    },
    [authUser, updateState],
  );

  const deleteNote = useCallback(
    async (noteId: string) => {
      updateState((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== noteId),
      }));
      if (authUser && !noteId.startsWith("note-")) {
        await supabase.from("study_notes").delete().eq("id", noteId).eq("user_id", authUser.id);
      }
      toast.success("Note deleted");
    },
    [authUser, updateState],
  );

  const saveProfileEdit = useCallback(
    async (input: { fullName: string; fullNameAm: string; phone: string; institution: string }) => {
      updateState((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          name: input.fullName,
          nameAm: input.fullNameAm,
          phone: input.phone,
          institution: input.institution,
        },
      }));
      await syncProfilePatch({
        full_name: input.fullName,
        full_name_am: input.fullNameAm,
        phone: input.phone,
        institution: input.institution,
      });
      toast.success("Profile updated");
    },
    [syncProfilePatch, updateState],
  );

  const recordExamResult = useCallback(
    async (result: ExamResultSummary, lang: LanguagePref, mode: ExamMode) => {
      const completedAt = new Date().toISOString();
      const withTime: ExamResultSummary = { ...result, completedAt };
      updateState((prev) => ({
        ...prev,
        examSession: null,
        lastExamResult: withTime,
        examHistory: [withTime, ...prev.examHistory].slice(0, 20),
      }));
      if (authUser) {
        await supabase.from("exam_attempts").insert({
          user_id: authUser.id,
          job_tier: result.jobTier,
          exam_lang: lang,
          exam_mode: mode,
          correct_count: result.correct,
          total_questions: result.total,
          score_pct: result.scorePct,
          cluster_stats: result.clusterStats as unknown as Record<string, never>,
        });
      }
    },
    [authUser, updateState],
  );

  const unlockPremiumDemo = useCallback(
    async (gateway: "Telebirr" | "Chapa") => {
      if (gateway === "Telebirr") {
        throw new Error("Telebirr test transfers require manual review and do not change paid membership.");
      }
      if (authUser) {
        const res = await verifyDemoPayment({ data: { gateway } });
        updateState((prev) => ({
          ...prev,
          user: { ...prev.user, isPremium: true },
          examConfig: { ...prev.examConfig, questionCount: 50 },
        }));
        toast.success(`Full exam bank unlocked via ${res.gateway}.`);
      } else {
        updateState((prev) => ({
          ...prev,
          user: { ...prev.user, isPremium: true },
          examConfig: { ...prev.examConfig, questionCount: 50 },
        }));
        toast.success(`Full exam bank unlocked on this device (${gateway}).`);
      }
    },
    [authUser, updateState, verifyDemoPayment],
  );

  const sendSupportMessage = useCallback(
    async (message: string) => {
      const at = new Date().toLocaleString();
      updateState((prev) => ({
        ...prev,
        supportMessages: [{ id: `sup-${Date.now()}`, msg: message, at }, ...prev.supportMessages],
      }));
      if (authUser) {
        const { error } = await supabase
          .from("support_messages")
          .insert({ user_id: authUser.id, message });
        if (error) {
          toast.error("Could not send support message.");
          return;
        }
      }
      toast.success("Message received! Support will respond shortly.");
    },
    [authUser, updateState],
  );

  const finishOnboarding = useCallback(() => {
    updateState((prev) => ({ ...prev, onboarded: true, activeTab: "study" }));
    void syncProfilePatch({ onboarded: true });
    toast.success("Preferences saved");
  }, [syncProfilePatch, updateState]);

  const openWizard = useCallback(
    (step: 1 | 2 = 2) => {
      setWizardStep(step);
      updateState((prev) => ({ ...prev, onboarded: false }));
    },
    [updateState],
  );

  const continueAsGuest = useCallback(() => {
    updateState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        name: "Guest learner",
        nameAm: "እንግዳ ተማሪ",
        authMethod: "Offline",
      },
    }));
    setWizardStep(2);
    toast.success("Continuing offline");
  }, [updateState]);

  const signOut = useCallback(async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    setAuthUser(null);
    setWizardStep(1);
    updateState(() => ({ ...INITIAL_STATE, onboarded: false }));
    toast.success("Signed out");
  }, [queryClient, updateState]);

  return {
    authUser,
    authReady,
    cloudLoading,
    state,
    wizardStep,
    setWizardStep,
    updateState,
    updatePrefs,
    updateExamConfig,
    selectUnit,
    markUnitComplete,
    setHighlight,
    removeHighlight,
    toggleBookmark,
    addNote,
    deleteNote,
    saveProfileEdit,
    recordExamResult,
    unlockPremiumDemo,
    sendSupportMessage,
    finishOnboarding,
    openWizard,
    continueAsGuest,
    signOut,
  };
}