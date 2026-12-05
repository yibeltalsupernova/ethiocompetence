import { z } from "zod";

export const testTransferSchema = z.object({
  reference: z.string().trim().toUpperCase().min(6, "Enter at least 6 characters.").max(64)
    .regex(/^[A-Z0-9-]+$/, "Use letters, numbers, or hyphens only."),
});

export const reviewTransferSchema = z.object({
  id: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
});

export function canReviewTransfer(isAdmin: boolean, status: string): boolean {
  return isAdmin && status === "pending";
}
