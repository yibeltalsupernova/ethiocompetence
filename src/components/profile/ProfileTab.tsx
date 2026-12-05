import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Download, LogIn, LogOut, Mail } from "lucide-react";
import { toast } from "sonner";
import type { LanguagePref, ReaderTheme } from "@/data/framework";
import type { StudyPrefsState, UserProfileState } from "@/hooks/use-ethiocivil-store";
import {
  PREMIUM_PRICE_ETB,
  profileEditSchema,
  supportMessageSchema,
} from "@/lib/ethiocivil-engine";
import { Switch } from "@/components/ui/switch";
import { PaymentModal } from "@/components/exam/PaymentModal";
import { TransferRequests } from "@/components/exam/TransferRequests";

interface ProfileTabProps {
  user: UserProfileState;
  prefs: StudyPrefsState;
  isSignedIn: boolean;
  userEmail: string | null;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onUpdatePrefs: (partial: Partial<StudyPrefsState>) => void;
  onSaveProfile: (input: {
    fullName: string;
    fullNameAm: string;
    phone: string;
    institution: string;
  }) => Promise<void>;
  onSendSupport: (message: string) => Promise<void>;
  onUnlockPremium: (gateway: "Telebirr" | "Chapa") => Promise<void>;
  onOpenWizard: (step: 1 | 2) => void;
  onSignOut: () => Promise<void>;
}

export function ProfileTab({
  user,
  prefs,
  isSignedIn,
  userEmail,
  canInstallPwa,
  onInstallPwa,
  onUpdatePrefs,
  onSaveProfile,
  onSendSupport,
  onUnlockPremium,
  onOpenWizard,
  onSignOut,
}: ProfileTabProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const [fullName, setFullName] = useState(user.name);
  const [fullNameAm, setFullNameAm] = useState(user.nameAm);
  const [phone, setPhone] = useState(user.phone);
  const [institution, setInstitution] = useState(user.institution);
  const [supportText, setSupportText] = useState("");

  function openEditModal() {
    setFullName(user.name);
    setFullNameAm(user.nameAm);
    setPhone(user.phone);
    setInstitution(user.institution);
    setEditOpen(true);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = profileEditSchema.safeParse({ fullName, fullNameAm, phone, institution });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please check your profile fields.");
      return;
    }
    await onSaveProfile(parsed.data);
    setEditOpen(false);
  }

  async function handleSupportSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = supportMessageSchema.safeParse({ message: supportText });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Please write a message first.");
      return;
    }
    await onSendSupport(parsed.data.message);
    setSupportText("");
    setContactOpen(false);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
            {(user.name.charAt(0) || "C").toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">{user.name}</div>
            <div className="truncate text-xs text-muted-foreground">{user.nameAm}</div>
            <div className="mt-0.5 truncate text-[11px] font-medium text-primary">
              {isSignedIn ? (userEmail ?? "Signed in") : "Stored on this device"} ·{" "}
              {user.isPremium ? "Full Access" : "Free Plan"}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={openEditModal}
          className="shrink-0 rounded-lg border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold"
        >
          Edit
        </button>
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5">
        <div className="text-xs font-bold">Reading &amp; App Settings / ቅንብሮች</div>

        <div className="flex items-center justify-between text-xs">
          <div>
            <div className="font-semibold">Unit check (&gt;70%)</div>
            <div className="text-xs text-muted-foreground">
              Require 4-question pass to unlock next unit
            </div>
          </div>
          <Switch
            aria-label="Toggle unit quiz check"
            checked={prefs.quizGateEnabled}
            onCheckedChange={(checked) => onUpdatePrefs({ quizGateEnabled: checked })}
          />
        </div>

        <div className="flex items-center justify-between text-xs">
          <label htmlFor="profile-lang-select" className="font-bold">
            Language / ቋንቋ
          </label>
          <select
            id="profile-lang-select"
            value={prefs.language}
            onChange={(e) => onUpdatePrefs({ language: e.target.value as LanguagePref })}
            className="rounded-xl border border-border bg-surface-muted px-2.5 py-1.5 font-bold"
          >
            <option value="bilingual">Bilingual (EN + AM)</option>
            <option value="am">አማርኛ (Amharic)</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="font-bold">Theme / ገጽታ</span>
          <div className="flex gap-1">
            {(["light", "sepia", "dark"] as ReaderTheme[]).map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => onUpdatePrefs({ theme: th })}
                className={`rounded-lg px-2.5 py-1 font-bold capitalize transition ${
                  prefs.theme === th
                    ? "bg-primary text-primary-foreground"
                    : "bg-surface-muted text-foreground"
                }`}
              >
                {th}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="font-bold">Font Size ({prefs.fontSize}px)</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdatePrefs({ fontSize: prefs.fontSize - 1 })}
              className="h-7 w-7 rounded-lg border border-border bg-surface-muted font-bold"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => onUpdatePrefs({ fontSize: prefs.fontSize + 1 })}
              className="h-7 w-7 rounded-lg border border-border bg-surface-muted font-bold"
            >
              A+
            </button>
          </div>
        </div>

        {!user.isPremium && (
          <button
            type="button"
            onClick={() => setPaymentOpen(true)}
            className="flex w-full items-center justify-center rounded-xl bg-gold py-2.5 text-xs font-bold text-gold-foreground"
          >
            Unlock full exam bank ({PREMIUM_PRICE_ETB} ETB)
          </button>
        )}

        {canInstallPwa && (
          <button
            type="button"
            onClick={onInstallPwa}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted py-2.5 text-xs font-semibold text-foreground"
          >
            <Download className="h-3.5 w-3.5" /> Add to home screen
          </button>
        )}
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5 text-xs">
        <div className="font-bold">About &amp; Support / ስለ መተግበሪያው</div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Independent exam prep guide built around the FDRE Civil Service Behavioral Competency
          Framework (Meskerem 2017). Not affiliated with the Ethiopian Civil Service Commission.
        </p>
        <div className="flex gap-2 pt-1">
          <Link
            to="/contact"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2 font-semibold text-primary-foreground"
          >
            <Mail className="h-3.5 w-3.5" /> Contact us / ያግኙን
          </Link>
          <button
            type="button"
            onClick={() => onOpenWizard(2)}
            className="flex-1 rounded-xl border border-border bg-surface-muted py-2 font-semibold"
          >
            Study setup
          </button>
        </div>
        <div className="flex items-center justify-between pt-1 text-[11px] font-medium">
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="text-primary hover:underline"
          >
            Send feedback
          </button>
          <Link to="/privacy" className="text-muted-foreground hover:text-primary hover:underline">
            Privacy policy
          </Link>
        </div>
        <div className="pt-1">
          {isSignedIn ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-danger-soft py-2 font-semibold text-danger-text"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenWizard(1)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted py-2 font-semibold text-primary"
            >
              <LogIn className="h-3.5 w-3.5" /> Sign in to sync progress
            </button>
          )}
        </div>
      </div>

      {isSignedIn && <TransferRequests />}

      {editOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditOpen(false);
          }}
        >
          <form
            onSubmit={(e) => void handleEditSubmit(e)}
            className="w-full max-w-[410px] space-y-2.5 rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl"
          >
            <h3 className="text-base font-extrabold">Edit Profile / መገለጫ አስተካክል</h3>
            <div>
              <label className="mb-1 block text-xs font-bold">Full Name (English)</label>
              <input
                type="text"
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-input bg-surface-app px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">ስም (አማርኛ)</label>
              <input
                type="text"
                maxLength={120}
                value={fullNameAm}
                onChange={(e) => setFullNameAm(e.target.value)}
                className="w-full rounded-xl border border-input bg-surface-app px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Phone / ስልክ</label>
              <input
                type="tel"
                maxLength={30}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-input bg-surface-app px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">Institution / ተቋም</label>
              <input
                type="text"
                maxLength={160}
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full rounded-xl border border-input bg-surface-app px-3 py-2 text-xs"
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="flex-1 rounded-xl border border-border bg-surface-muted py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      {contactOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setContactOpen(false);
          }}
        >
          <form
            onSubmit={(e) => void handleSupportSubmit(e)}
            className="w-full max-w-[410px] space-y-3 rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl"
          >
            <div>
              <h3 className="text-base font-extrabold">Contact Support / ድጋፍ ያግኙ</h3>
              <p className="text-[11px] text-muted-foreground">
                Send feedback on questions, Amharic/English text, or exam features.
              </p>
            </div>
            <textarea
              rows={3}
              maxLength={2000}
              value={supportText}
              onChange={(e) => setSupportText(e.target.value)}
              placeholder="Your message..."
              className="w-full rounded-xl border border-input bg-surface-app px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setContactOpen(false)}
                className="flex-1 rounded-xl border border-border bg-surface-muted py-2.5 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
              >
                Send Message
              </button>
            </div>
          </form>
        </div>
      )}

      {paymentOpen && (
        <PaymentModal
          requestedCount={100}
          isSignedIn={isSignedIn}
          onUnlock={onUnlockPremium}
          onClose={() => setPaymentOpen(false)}
        />
      )}
    </div>
  );
}
