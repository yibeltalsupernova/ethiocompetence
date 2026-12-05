import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { listTestTransfersFn, reviewTestTransferFn } from "@/lib/telebirr.functions";
import { canReviewTransfer } from "@/lib/telebirr-rules";

export function TransferRequests() {
  const [scope, setScope] = useState<"mine" | "review">("mine");
  const [busy, setBusy] = useState<string | null>(null);
  const list = useServerFn(listTestTransfersFn);
  const review = useServerFn(reviewTestTransferFn);
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["telebirr-test-requests", scope], queryFn: () => list({ data: { scope } }), staleTime: 0 });

  async function decide(id: string, decision: "approved" | "rejected") {
    setBusy(id);
    try {
      await review({ data: { id, decision } });
      await client.invalidateQueries({ queryKey: ["telebirr-test-requests"] });
      toast.success(decision === "approved" ? "Test request approved. No paid membership changed." : "Test request rejected.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not review this request."); }
    finally { setBusy(null); }
  }

  return <section className="space-y-3 border-t border-border pt-4">
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-bold">Telebirr test requests</h3>
      <Button variant="ghost" size="icon" aria-label="Refresh transfer requests" title="Refresh transfer requests" disabled={query.isFetching} onClick={() => void query.refetch()}><RefreshCw className={query.isFetching ? "animate-spin motion-reduce:animate-none" : ""} /></Button>
    </div>
    {query.data?.isAdmin && <div className="flex flex-wrap gap-2">
      <Button size="sm" variant={scope === "mine" ? "default" : "outline"} onClick={() => setScope("mine")}>My requests</Button>
      <Button size="sm" variant={scope === "review" ? "default" : "outline"} onClick={() => setScope("review")}>Review requests</Button>
    </div>}
    {query.isPending ? <p className="text-xs text-muted-foreground">Loading requests…</p> : query.isError ? <p role="alert" className="text-xs text-danger-text">{query.error.message}</p> : query.data.requests.length === 0 ? <p className="text-xs text-muted-foreground">No test requests yet.</p> : <ul className="divide-y divide-border">
      {query.data.requests.map(request => <li key={request.id} className="space-y-2 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-all text-xs font-semibold">{request.reference}</p>
            {scope === "review" && <p className="text-xs text-muted-foreground">{request.learner?.full_name || "Learner"}</p>}
            <p className="text-[11px] text-muted-foreground">{new Date(request.created_at).toLocaleString()} · {request.amount_etb} ETB · Test only</p>
          </div>
          <span className="shrink-0 text-xs font-semibold text-primary">{request.status === "pending" ? "Awaiting review" : request.status === "approved" ? "Test approved" : "Rejected"}</span>
        </div>
        {scope === "review" && canReviewTransfer(query.data.isAdmin, request.status) && <div className="flex gap-2">
          <Button size="sm" disabled={Boolean(busy)} onClick={() => void decide(request.id, "approved")}><Check /> Approve test</Button>
          <Button size="sm" variant="outline" disabled={Boolean(busy)} onClick={() => void decide(request.id, "rejected")}><X /> Reject</Button>
        </div>}
      </li>)}
    </ul>}
    <p className="text-[11px] leading-relaxed text-muted-foreground">Test approval records the review only. It does not verify a real transfer or change paid membership. Showing the latest 50 requests.</p>
  </section>;
}