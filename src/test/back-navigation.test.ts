import { describe, expect, it } from "vitest";
import { decideBackAction, EXIT_WINDOW_MS } from "@/lib/back-navigation";

describe("phone back button", () => {
  it("returns to the home tab from any other tab instead of leaving the app", () => {
    expect(decideBackAction({ isHome: false, now: 5000, lastHomeBackAt: 4900 })).toBe("go-home");
  });

  it("only warns on the first back press on home", () => {
    expect(decideBackAction({ isHome: true, now: 5000, lastHomeBackAt: null })).toBe("warn");
  });

  it("leaves the app on a second back press shortly after the first", () => {
    expect(decideBackAction({ isHome: true, now: 5000, lastHomeBackAt: 4000 })).toBe("exit");
  });

  it("warns again when the second press comes too late", () => {
    expect(
      decideBackAction({ isHome: true, now: 5000 + EXIT_WINDOW_MS + 1, lastHomeBackAt: 5000 }),
    ).toBe("warn");
  });
});
