import { useState } from "react";
import { X } from "lucide-react";
import { PREMIUM_PRICE_ETB } from "@/lib/ethiocivil-engine";

interface PaymentModalProps {
  requestedCount: number;
  isSignedIn: boolean;
  onUnlock: (gateway: "Telebirr" | "Chapa") => Promise<void>;
  onClose: () => void;
}

export function PaymentModal({
  requestedCount,
  isSignedIn,
  onUnlock,
  onClose,
}: PaymentModalProps) {
  const [busy, setBusy] = useState<"Telebirr" | "Chapa" | null>(null);

  async function handlePay(gateway: "Telebirr" | "Chapa") {
    setBusy(gateway);
    try {
      await onUnlock(gateway);
      onClose();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="w-full max-w-[410px] space-y-3 rounded-t-3xl border border-border bg-card p-5 shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-gold-soft px-2.5 py-0.5 text-[10px] font-extrabold text-gold-text uppercase">
            Ethiopian Payment Gateway (Demo)
          </span>
          <button
            type="button"
            aria-label="Close payment modal"
            disabled={Boolean(busy)}
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="text-base font-extrabold">Unlock Full Exam Bank (50–200 Qs)</h3>
        <p className="text-xs leading-relaxed text-muted-foreground">
          You selected <b>{requestedCount} questions</b>. Unlock full mock banks, all job tiers, and
          detailed cluster analytics via <b>Chapa</b> or <b>Telebirr</b>.
        </p>

        <div className="flex items-center justify-between rounded-2xl bg-surface-muted p-3 text-xs">
          <span className="font-bold">Full Competency Exam Pass (ETB)</span>
          <span className="text-base font-extrabold text-primary">{PREMIUM_PRICE_ETB} ETB</span>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void handlePay("Telebirr")}
            className="flex w-full items-center justify-between rounded-2xl bg-telebirr px-4 py-3 text-xs font-extrabold text-telebirr-foreground shadow transition hover:opacity-95 disabled:opacity-50"
          >
            <span>
              {busy === "Telebirr" ? "Verifying Telebirr..." : "Pay with Telebirr / በቴሌብር ይክፈሉ"}
            </span>
            <span>{PREMIUM_PRICE_ETB} ETB →</span>
          </button>
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void handlePay("Chapa")}
            className="flex w-full items-center justify-between rounded-2xl bg-chapa px-4 py-3 text-xs font-extrabold text-chapa-foreground shadow transition hover:opacity-95 disabled:opacity-50"
          >
            <span>
              {busy === "Chapa" ? "Verifying Chapa..." : "Pay with Chapa (CBE / Bank / Card)"}
            </span>
            <span>{PREMIUM_PRICE_ETB} ETB →</span>
          </button>
        </div>

        <p className="text-[10px] leading-relaxed text-muted-foreground">
          Demo mode: {isSignedIn ? "verified via server receipt log" : "saved locally on device"}. No
          real ETB charge is processed until live Chapa/Telebirr merchant keys are connected.
        </p>
      </div>
    </div>
  );
}