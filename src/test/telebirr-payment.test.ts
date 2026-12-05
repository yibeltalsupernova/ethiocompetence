import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    let validate: (input: unknown) => unknown = (input) => input;
    const builder = {
      middleware: () => builder,
      inputValidator: (validator: (input: unknown) => unknown) => {
        validate = validator;
        return builder;
      },
      handler: (callback: (args: unknown) => Promise<unknown>) => async (args: { data: unknown }) =>
        callback({
          data: validate(args.data),
          context: {
            userId: "00000000-0000-4000-8000-000000000001",
            supabase: { rpc: mocks.rpc, from: mocks.from },
          },
        }),
    };
    return builder;
  },
}));
import {
  listTestTransfersFn,
  submitTestTransferFn,
  reviewTestTransferFn,
} from "@/lib/telebirr.functions";
import { verifyDemoPaymentFn } from "@/lib/ethiocivil-server";

describe("Payments temporarily disabled", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("blocks Chapa upgrades without writing receipts or membership", async () => {
    await expect(verifyDemoPaymentFn({ data: { gateway: "Chapa" } })).rejects.toThrow(
      "Payments are currently unavailable.",
    );
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("blocks Telebirr submissions without saving a request", async () => {
    await expect(submitTestTransferFn({ data: { reference: "TEST-PAUSED-001" } })).rejects.toThrow(
      "Payments are currently unavailable.",
    );
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it("blocks transfer review without changing existing requests", async () => {
    await expect(
      reviewTestTransferFn({
        data: { id: "00000000-0000-4000-8000-000000000002", decision: "approved" },
      }),
    ).rejects.toThrow("Payments are currently unavailable.");
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("blocks payment request listings", async () => {
    await expect(listTestTransfersFn({ data: { scope: "mine" } })).rejects.toThrow(
      "Payments are currently unavailable.",
    );
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
});
