import { useState, type FormEvent } from "react";
import { Download, LogIn, LogOut, Mail, ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import type { LanguagePref, ReaderTheme } from "@/data/framework";
import type { StudyPrefsState, UserProfileState } from "@/hooks/use-ethiocivil-store";
import {
  PREMIUM_PRICE_ETB,
  profileEditSchema,
  supportMessageSchema,
} from "@/lib/ethiocivil-engine";
import { PaymentModal } from "@/components/exam/PaymentModal";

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
      <div className="flex items-center justify-between gap-3 rounded-3xl border border-border bg-card p-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground">
            {(user.name.charAt(0) || "C").toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold">{user.name}</div>
            <div className="truncate text-[11px] text-muted-foreground">{user.nameAm}</div>
            <div className="mt-0.5 flex items-center gap-1 text-[10px] font-bold text-primary">
              <ShieldCheck className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {isSignedIn ? `Cloud Sync (${userEmail ?? user.authMethod})` : "Offline Guest"} •{" "}
                {user.isPremium ? "Premium Active" : "Standard Access"}
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={openEditModal}
          className="shrink-0 rounded-xl border border-border bg-surface-muted px-3 py-1.5 text-xs font-bold"
        >
          Edit
        </button>
      </div>

      <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5">
        <div className="text-xs font-extrabold">App &amp; Reader Settings / ቅንብሮች</div>

        <div className="flex items-center justify-between text-xs">
          <div>
            <div className="font-bold">Section Quiz Gate (&gt;70%)</div>
            <div className="text-[11px] text-muted-foreground">
              Require 4-Q quiz pass between units
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUpdatePrefs({ quizGateEnabled: !prefs.quizGateEnabled })}
            className={`rounded-xl px-3 py-1.5 font-extrabold transition ${
              prefs.quizGateEnabled
                ? "bg-success text-success-foreground"
                : "bg-surface-muted text-muted-foreground"
            }`}
          >
            {prefs.quizGateEnabled ? "ON" : "OFF"}
          </button>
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
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gold py-2.5 text-xs font-extrabold text-gold-foreground"
          >
            <Star className="h-3.5 w-3.5" /> Upgrade via Chapa / Telebirr ({PREMIUM_PRICE_ETB} ETB)
          </button>
        )}

        {canInstallPwa && (
          <button
            type="button"
            onClick={onInstallPwa}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-primary/40 bg-success-soft py-2.5 text-xs font-extrabold text-success-text"
          >
            <Download className="h-3.5 w-3.5" /> Install App on Android Home Screen
          </button>
        )}
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5 text-xs">
        <div className="font-extrabold">About &amp; Support / ስለ መተግበሪያው እና ድጋፍ</div>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Prepared for civil service exam readiness aligned with the FDRE Civil Service Behavioral
          Competency Framework (Meskerem 2017). Independent study aid; not an official government
          portal.
        </p>
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2 font-bold text-primary-foreground"
          >
            <Mail className="h-3.5 w-3.5" /> Contact Us / ያግኙን
          </button>
          <button
            type="button"
            onClick={() => onOpenWizard(2)}
            className="flex-1 rounded-xl border border-border bg-surface-muted py-2 font-bold"
          >
            Re-run Wizard
          </button>
        </div>
        <div className="pt-1">
          {isSignedIn ? (
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-danger-soft py-2 font-bold text-danger-text"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenWizard(1)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface-muted py-2 font-bold text-primary"
            >
              <LogIn className="h-3.5 w-3.5" /> Sign In for Cloud Sync
            </button>
          )}
        </div>
      </div>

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