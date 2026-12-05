import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertPaymentsEnabled } from "@/lib/payment-availability";

const demoPaymentSchema = z.object({
  gateway: z.literal("Chapa"),
});

/**
 * Server-verified demo payment upgrade for signed-in users.
 * Direct client-side updates to profiles.is_premium are blocked by a DB trigger;
 * only this authenticated server function records a receipt and unlocks premium.
 */
export const verifyDemoPaymentFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => demoPaymentSchema.parse(input))
  .handler(async ({ data, context }) => {
    assertPaymentsEnabled();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const reference = `DEMO-${data.gateway.toUpperCase()}-${Date.now()}`;

    const { error: txError } = await supabaseAdmin.from("payment_transactions").insert({
      user_id: context.userId,
      gateway: data.gateway,
      amount_etb: 149,
      status: "demo_verified",
      reference,
    });
    if (txError) throw new Error(txError.message);

    const { error: profileError } = await supabaseAdmin
      .from("profiles")
      .update({ is_premium: true, exam_question_count: 50 })
      .eq("id", context.userId);
    if (profileError) throw new Error(profileError.message);

    return { ok: true as const, reference, gateway: data.gateway, amountEtb: 149 };
  });
