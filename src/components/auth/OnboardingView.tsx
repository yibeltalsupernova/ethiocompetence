import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Mail } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import type { DailyGoalMin, LanguagePref, ReaderTheme } from "@/data/framework";
import type { StudyPrefsState } from "@/hooks/use-ethiocivil-store";
import { Switch } from "@/components/ui/switch";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { isNativeApp, startNativeGoogleSignIn } from "@/lib/native-google-auth";
import markAsset from "@/assets/ethio-mark.webp.asset.json";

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

  async function handleGoogleSignIn() {
    setBusy(true);
    try {
      if (isNativeApp()) {
        // Inside the Android app, Google sign-in runs in the phone's browser and returns by deep link.
        try {
          await startNativeGoogleSignIn();
        } catch {
          toast.error("Sign-in could not open. Please try again.");
        }
        return;
      }
      const result = await lovable.auth.signInWithOAuth("google", {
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
        toast.success("Welcome back");
        onSetStep(2);
      }
    } finally {
      setBusy(false);
    }
  }

  if (step === 1) {
    return (
      <div className="space-y-4 py-2">
        <div className="hero-gradient rounded-2xl border-t-4 border-gold p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            <img
              src={markAsset.url}
              alt=""
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 object-contain"
            />
            <div>
              <div className="text-[11px] font-semibold text-gold">
                FDRE Civil Service · Meskerem 2017
              </div>
              <h1 className="text-xl leading-tight font-bold tracking-tight">EthioCompetence</h1>
              <div className="text-xs font-medium text-brand-hero-muted">
                የባህርያዊ ብቃት ማዕቀፍ ጥናት እና ፈተና
              </div>
            </div>
          </div>
          <p className="text-[13px] leading-relaxed text-brand-hero-muted">
            Read all 16 behavioral competency units in Amharic and English, check your mastery after
            each section, and practice by job tier.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <div>
            <h2 className="text-sm font-bold">Sign in / መግቢያ</h2>
            <p className="text-xs text-muted-foreground">
              Save your highlights, notes, and exam scores across devices.
            </p>
          </div>

          <GoogleSignInButton disabled={busy} onClick={() => void handleGoogleSignIn()} />

          <div className="flex items-center gap-3 py-0.5 text-[11px] text-muted-foreground">
            <div className="h-px flex-1 bg-border" />
            <span>or with email</span>
            <div className="h-px flex-1 bg-border" />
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
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-xs font-semibold text-primary-foreground transition hover:opacity-95 disabled:opacity-50"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>{authMode === "signin" ? "Sign in with email" : "Create account"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAuthMode((m) => (m === "signin" ? "signup" : "signin"))}
              className="w-full py-1 text-center text-xs font-medium text-primary hover:underline"
            >
              {authMode === "signin"
                ? "New here? Create an account"
                : "Already have an account? Sign in"}
            </button>
          </form>

          <div className="border-t border-border pt-2.5">
            <button
              type="button"
              onClick={onContinueGuest}
              className="flex w-full items-center justify-center gap-1 rounded-xl bg-surface-muted py-2.5 text-xs font-semibold text-foreground transition hover:bg-secondary"
            >
              <span>Continue without an account / ያለ መለያ ቀጥል</span>
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-5 text-xs font-medium text-muted-foreground">
          <Link to="/contact" className="hover:text-primary hover:underline">
            Contact us
          </Link>
          <Link to="/privacy" className="hover:text-primary hover:underline">
            Privacy policy
          </Link>
        </div>
      </div>
    );
  }

  // Step 2: Preference Setup Wizard (explicitly NO Job Tier filter here)
  return (
    <div className="space-y-3.5 py-2">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold">Study Preferences / የጥናት ምርጫ</h2>
          <p className="text-xs text-muted-foreground">You can change these anytime in Profile.</p>
        </div>
        {!isSignedIn && (
          <button
            type="button"
            onClick={() => onSetStep(1)}
            className="text-xs font-medium text-muted-foreground hover:underline"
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
          <div className="text-xs font-bold">4. Unit Check (&gt;70% to unlock next)</div>
          <div className="text-xs text-muted-foreground">
            Pass a 4-question check before moving to the next unit
          </div>
        </div>
        <Switch
          aria-label="Enable unit quiz check"
          checked={prefs.quizGateEnabled}
          onCheckedChange={(checked) => onUpdatePrefs({ quizGateEnabled: checked })}
        />
      </div>

      <button
        type="button"
        onClick={onFinish}
        className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-95"
      >
        Start studying / ጥናት ጀምር
      </button>
    </div>
  );
}
