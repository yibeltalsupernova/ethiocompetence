import { useState, type FormEvent } from "react";
import { ArrowRight, Mail, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import type { DailyGoalMin, LanguagePref, ReaderTheme } from "@/data/framework";
import type { StudyPrefsState } from "@/hooks/use-ethiocivil-store";
import { GoogleSignInButton } from "./GoogleSignInButton";

interface OnboardingViewProps {
  step: 1 | 2;
  isSignedIn: boolean;
  prefs: StudyPrefsState;
  onSetStep: (step: 1 | 2) => void;
  onUpdatePrefs: (partial: Partial<StudyPrefsState>) => void;
  onContinueGuest: () => void;
  onFinish: () => void;
}

export function OnboardingView({
  step,
  isSignedIn,
  prefs,
  onSetStep,
  onUpdatePrefs,
  onContinueGuest,
  onFinish,
}: OnboardingViewProps) {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleOAuth(provider: "google" | "lovable") {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error(result.error.message || "Sign-in could not complete.");
      } else if (!result.redirected) {
        onSetStep(2);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || password.length < 6) {
      toast.error("Enter a valid email and a password of at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      if (authMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName.trim() || cleanEmail.split("@")[0] },
          },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (!data.session) {
          toast.success("Verification link sent! Check your email to activate your account.");
        } else {
          onSetStep(2);
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Signed in to cloud sync");
        onSetStep(2);
      }
    } finally {
      setBusy(false);
    }
  }

  if (step === 1) {
    return (
      <div className="space-y-4 py-2">
        <div className="hero-gradient relative overflow-hidden rounded-3xl p-5 shadow-lg">
          <div className="pointer-events-none absolute -top-8 -right-8 h-28 w-28 rounded-full bg-gold/20" />
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold text-xl font-extrabold text-gold-foreground shadow">
              ብቃት
            </div>
            <div>
              <div className="text-[11px] font-bold tracking-wider text-gold uppercase">
                FDRE Civil Service • Meskerem 2017
              </div>
              <h1 className="text-xl leading-tight font-extrabold">EthioCivil Prep</h1>
              <div className="text-xs font-medium text-brand-hero-muted">
                የባህርያዊ ብቃት ማዕቀፍ ጥናት እና ፈተና
              </div>
            </div>
          </div>
          <p className="text-xs leading-relaxed text-brand-hero-muted">
            Structured bilingual study reader, &gt;70% gated unit quizzes, and tier-selectable mock
            exams across all 16 behavioral competency units.
          </p>
        </div>

        <div className="space-y-3 rounded-3xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Sign In / መግቢያ</h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-[10px] font-semibold text-success-text">
              <Smartphone className="h-3 w-3" /> Android PWA
            </span>
          </div>

          <div className="space-y-2">
            <GoogleSignInButton disabled={busy} onClick={() => void handleOAuth("google")} />
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleOAuth("lovable")}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-3 text-sm font-medium text-secondary-foreground transition hover:border-primary/50 active:scale-[0.99] disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>Continue with Lovable</span>
            </button>
          </div>

          <div className="relative py-1 text-center text-[11px] text-muted-foreground">
            <span className="bg-card px-2">or use email &amp; password</span>
          </div>

          <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-2.5">
            {authMode === "signup" && (
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name (English)"
                maxLength={120}
                className="w-full rounded-xl border border-input bg-surface-app px-3.5 py-2.5 text-xs font-medium focus:border-primary focus:outline-none"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl border border-input bg-surface-app px-3.5 py-2.5 text-xs font-medium focus:border-primary focus:outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min. 6 characters)"
              className="w-full rounded-xl border border-input bg-surface-app px-3.5 py-2.5 text-xs font-medium focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition hover:opacity-95 disabled:opacity-50"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{authMode === "signin" ? "Sign In with Email" : "Create Cloud Account"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAuthMode((m) => (m === "signin" ? "signup" : "signin"))}
              className="w-full text-center text-[11px] font-semibold text-primary underline"
            >
              {authMode === "signin"
                ? "New here? Create an account"
                : "Already have an account? Sign in"}
            </button>
          </form>

          <div className="border-t border-dashed border-border pt-2.5">
            <button
              type="button"
              onClick={onContinueGuest}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-surface-muted py-2.5 text-xs font-bold text-primary transition hover:opacity-90"
            >
              <span>Skip &amp; Try Instant Offline Preview / በፍጥነት ይሞክሩ</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Preference Setup Wizard (explicitly NO Job Tier filter here)
  return (
    <div className="space-y-3.5 py-2">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold tracking-wider text-primary uppercase">
            Step 2 of 2 • የምርጫ ዝግጅት
          </span>
          <h2 className="text-base font-extrabold">Personalize Study Setup</h2>
        </div>
        {!isSignedIn && (
          <button
            type="button"
            onClick={() => onSetStep(1)}
            className="text-xs font-semibold text-muted-foreground underline"
          >
            Back
          </button>
        )}
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5">
        <div className="text-xs font-bold">1. Language / ቋንቋ</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "am", label: "አማርኛ" },
              { id: "en", label: "English" },
              { id: "bilingual", label: "Bilingual / ሁለቱም" },
            ] as Array<{ id: LanguagePref; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onUpdatePrefs({ language: opt.id })}
              className={`rounded-xl border px-2 py-2 text-[11px] font-bold transition ${
                prefs.language === opt.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-muted text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5">
        <div className="flex justify-between text-xs font-bold">
          <span>2. Daily Study Goal / ዕለታዊ ግብ</span>
          <span className="text-primary">{prefs.dailyGoalMin} min / ደቂቃ</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {([15, 30, 45, 60] as DailyGoalMin[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onUpdatePrefs({ dailyGoalMin: m })}
              className={`rounded-xl border py-2 text-xs font-bold transition ${
                prefs.dailyGoalMin === m
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-muted text-foreground"
              }`}
            >
              {m}m
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3.5">
        <div className="text-xs font-bold">3. Reader Theme &amp; Font / ገጽታ እና ፊደል</div>
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "light", label: "Light" },
              { id: "sepia", label: "Sepia" },
              { id: "dark", label: "Dark" },
            ] as Array<{ id: ReaderTheme; label: string }>
          ).map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => onUpdatePrefs({ theme: th.id })}
              className={`rounded-xl border py-2 text-xs font-bold transition ${
                prefs.theme === th.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-surface-muted text-foreground"
              }`}
            >
              {th.label}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold text-muted-foreground">
            Font Size ({prefs.fontSize}px)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdatePrefs({ fontSize: prefs.fontSize - 1 })}
              className="h-8 w-8 rounded-xl border border-border bg-surface-muted text-xs font-bold"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => onUpdatePrefs({ fontSize: prefs.fontSize + 1 })}
              className="h-8 w-8 rounded-xl border border-border bg-surface-muted text-xs font-bold"
            >
              A+
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
        <div>
          <div className="text-xs font-bold">4. Section Quiz Gate (&gt;70% to Advance)</div>
          <div className="text-[11px] text-muted-foreground">
            4-question unit quiz after reading each section
          </div>
        </div>
        <button
          type="button"
          onClick={() => onUpdatePrefs({ quizGateEnabled: !prefs.quizGateEnabled })}
          className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
            prefs.quizGateEnabled
              ? "bg-success text-success-foreground"
              : "bg-surface-muted text-muted-foreground"
          }`}
        >
          {prefs.quizGateEnabled ? "ENABLED" : "DISABLED"}
        </button>
      </div>

      <button
        type="button"
        onClick={onFinish}
        className="hero-gradient w-full rounded-2xl py-3.5 text-sm font-extrabold shadow-lg transition hover:opacity-95"
      >
        Start Studying / ጥናት ጀምር →
      </button>
    </div>
  );
}