import { describe, expect, it } from "vitest";
import { canReviewTransfer, testTransferSchema, reviewTransferSchema } from "@/lib/telebirr-rules";

describe("Manual Telebirr test requests", () => {
  it("requires a valid transfer reference", () => {
    expect(testTransferSchema.safeParse({ reference: "" }).success).toBe(false);
    expect(testTransferSchema.parse({ reference: " test-123456 " }).reference).toBe("TEST-123456");
    expect(testTransferSchema.safeParse({ reference: "<script>" }).success).toBe(false);
  });
  it("allows only protected approvers to review pending requests", () => {
    expect(canReviewTransfer(false, "pending")).toBe(false);
    expect(canReviewTransfer(true, "pending")).toBe(true);
  });
  it("does not allow an already reviewed request to be reviewed again", () => {
    expect(canReviewTransfer(true, "approved")).toBe(false);
    expect(canReviewTransfer(true, "rejected")).toBe(false);
  });
  it("accepts approval or rejection but not caller-supplied membership changes", () => {
    expect(reviewTransferSchema.safeParse({ id: "00000000-0000-4000-8000-000000000001", decision: "premium" }).success).toBe(false);
    expect(reviewTransferSchema.parse({ id: "00000000-0000-4000-8000-000000000001", decision: "approved", isPremium: true })).not.toHaveProperty("isPremium");
  });
});