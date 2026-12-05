import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { PREMIUM_PRICE_ETB } from "@/lib/ethiocivil-engine";
import { Button } from "@/components/ui/button";
import { TransferRequests } from "./TransferRequests";
import { submitTestTransferFn } from "@/lib/telebirr.functions";
import { testTransferSchema } from "@/lib/telebirr-rules";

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
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const submit = useServerFn(submitTestTransferFn);
  const queryClient = useQueryClient();

  async function handleTransfer() {
    setError("");
    const parsed = testTransferSchema.safeParse({ reference });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your reference."); return; }
    setBusy("Telebirr");
    try {
      await submit({ data: parsed.data });
      setReference("");
      setSubmitted(true);
      await queryClient.invalidateQueries({ queryKey: ["telebirr-test-requests"] });
    } catch (err) { setError(err instanceof Error ? err.message : "Could not submit your request."); }
    finally { setBusy(null); }
  }

  async function handlePay(gateway: "Telebirr" | "Chapa") {
    setBusy(gateway);
    try {
      await onUnlock(gateway);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout could not complete.");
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
      <div role="dialog" aria-modal="true" aria-labelledby="payment-title" className="max-h-[90dvh] w-full max-w-[410px] space-y-3 overflow-y-auto rounded-t-lg border border-border bg-card p-5 shadow-xl sm:rounded-lg">
        <div className="flex items-center justify-between">
          <h3 id="payment-title" className="text-base font-bold">Full exam bank</h3>
          <Button variant="ghost" size="icon"
            type="button"
            aria-label="Close payment modal"
            disabled={Boolean(busy)}
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <p className="text-[13px] leading-relaxed text-muted-foreground">
          You selected <b>{requestedCount} questions</b>. Telebirr personal transfers are currently being tested with manual review.
        </p>

        <div className="flex items-center justify-between rounded-xl bg-surface-muted p-3 text-xs">
          <span className="font-semibold">Full Competency Exam Pass</span>
          <span className="text-base font-bold text-primary">{PREMIUM_PRICE_ETB} ETB</span>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-bold">Telebirr personal transfer · Test only</h4>
          <p className="text-xs leading-relaxed text-muted-foreground">Do not send money. Enter a made-up transfer reference to test manual review. No wallet PIN, password, or verification code is needed.</p>
          {isSignedIn ? <form className="space-y-2" onSubmit={e => { e.preventDefault(); void handleTransfer(); }}>
            <label htmlFor="transfer-reference" className="block text-xs font-semibold">Test transfer reference</label>
            <input id="transfer-reference" value={reference} onChange={e => { setReference(e.target.value); setSubmitted(false); }} maxLength={64} placeholder="TEST-TRANSFER-001" autoComplete="off" className="w-full rounded-md border border-input bg-surface-app px-3 py-2 text-sm" required />
            <Button type="submit" disabled={Boolean(busy)} className="w-full bg-telebirr text-telebirr-foreground hover:bg-telebirr/90">{busy === "Telebirr" ? "Submitting…" : "Submit test request"}</Button>
            {submitted && <p role="status" className="text-xs text-primary">Request saved. Awaiting manual review; paid access has not changed.</p>}
          </form> : <p className="text-xs font-semibold text-primary">Sign in from Profile to submit a test request.</p>}
          {error && <p role="alert" className="text-xs text-danger-text">{error}</p>}
          {isSignedIn && <TransferRequests />}
          <Button variant="outline"
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void handlePay("Chapa")}
            className="flex w-full items-center justify-between rounded-xl bg-chapa px-4 py-3 text-xs font-semibold text-chapa-foreground transition hover:opacity-95 disabled:opacity-50"
          >
            <span>
              {busy === "Chapa" ? "Opening demo…" : "Chapa demo upgrade"}
            </span>
            <span>{PREMIUM_PRICE_ETB} ETB</span>
          </Button>
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          No real payment is charged. Chapa remains a separate demo upgrade{isSignedIn ? "" : " saved on this device"}.
        </p>
      </div>
    </div>
  );
}