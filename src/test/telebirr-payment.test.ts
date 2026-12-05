import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate: (input: unknown) => unknown = input => input;
    const builder = {
      middleware: () => builder,
      inputValidator: (validator: (input: unknown) => unknown) => { validate = validator; return builder; },
      handler: (callback: (args: unknown) => Promise<unknown>) => async (args: { data: unknown }) => callback({
        data: validate(args.data),
        context: { userId: "00000000-0000-4000-8000-000000000001", supabase: { rpc: mocks.rpc, from: mocks.from } },
      }),
    };
    return builder;
  },
}));
import { reviewTestTransferFn } from "@/lib/telebirr.functions";
import { verifyDemoPaymentFn } from "@/lib/ethiocivil-server";

describe("Telebirr test-only payment boundary", () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it("routes test approval to atomic review without writing paid membership", async () => {
    mocks.rpc.mockResolvedValue({ error: null });
    await reviewTestTransferFn({ data: { id: "00000000-0000-4000-8000-000000000002", decision: "approved" } });
    expect(mocks.rpc).toHaveBeenCalledWith("review_telebirr_test_transfer", { _id: "00000000-0000-4000-8000-000000000002", _decision: "approved" });
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("does not report success when approval permission is denied", async () => {
    mocks.rpc.mockResolvedValue({ error: { message: "Approval access required" } });
    await expect(reviewTestTransferFn({ data: { id: "00000000-0000-4000-8000-000000000002", decision: "approved" } })).rejects.toThrow("Approval access");
  });
  it("rejects Telebirr through the old automatic demo upgrade endpoint", async () => {
    await expect(verifyDemoPaymentFn({ data: { gateway: "Telebirr" } })).rejects.toThrow();
    expect(mocks.from).not.toHaveBeenCalled();
  });
});