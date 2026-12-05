import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { reviewTransferSchema, testTransferSchema } from "@/lib/telebirr-rules";
import { assertPaymentsEnabled } from "@/lib/payment-availability";

export const submitTestTransferFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => testTransferSchema.parse(input))
  .handler(async ({ data, context }) => {
    assertPaymentsEnabled();
    const { data: request, error } = await context.supabase
      .from("telebirr_transfer_requests")
      .insert({ user_id: context.userId, reference: data.reference })
      .select("id, reference, status")
      .single();
    if (error) {
      if (error.code === "23505")
        throw new Error(
          "You already have a pending request, or this reference has been used. Refresh your requests.",
        );
      throw new Error("Could not save the test request. Please try again.");
    }
    return request;
  });

export const listTestTransfersFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ scope: z.enum(["mine", "review"]) }).parse(input))
  .handler(async ({ data, context }) => {
    assertPaymentsEnabled();
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw new Error("Could not check approval access.");
    if (data.scope === "review" && !isAdmin) throw new Error("Approval access required.");
    let query = context.supabase
      .from("telebirr_transfer_requests")
      .select(
        "id, reference, amount_etb, status, created_at, reviewed_at, user_id, learner:profiles!telebirr_transfer_requests_user_id_fkey(full_name)",
      )
      .order("created_at", { ascending: false })
      .limit(50);
    if (data.scope === "mine") query = query.eq("user_id", context.userId);
    const { data: requests, error } = await query;
    if (error) throw new Error("Could not load transfer requests.");
    return { isAdmin: Boolean(isAdmin), requests: requests ?? [] };
  });

export const reviewTestTransferFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => reviewTransferSchema.parse(input))
  .handler(async ({ data, context }) => {
    assertPaymentsEnabled();
    // This atomic database function checks the caller's protected role again,
    // reviews pending test requests only, and never writes profiles.is_premium.
    const { error } = await context.supabase.rpc("review_telebirr_test_transfer", {
      _id: data.id,
      _decision: data.decision,
    });
    if (error)
      throw new Error("Approval access is required, or this request has already been reviewed.");
    return { ok: true as const };
  });
