import { describe, expect, it } from "vitest";
import { NATIVE_AUTH_CALLBACK, parseAuthCallback } from "@/lib/native-google-auth";

describe("native Google sign-in callback", () => {
  it("returns to the app's own package scheme", () => {
    expect(NATIVE_AUTH_CALLBACK).toBe("com.yibenova.ethiocivili://auth/callback");
  });

  it("reads tokens from the link fragment", () => {
    expect(
      parseAuthCallback(`${NATIVE_AUTH_CALLBACK}#access_token=a&refresh_token=r&state=s1`, "s1"),
    ).toEqual({ kind: "tokens", access_token: "a", refresh_token: "r" });
  });

  it("reads tokens from the query string", () => {
    expect(
      parseAuthCallback(`${NATIVE_AUTH_CALLBACK}?access_token=a&refresh_token=r`, "s1"),
    ).toEqual({ kind: "tokens", access_token: "a", refresh_token: "r" });
  });

  it("rejects a link whose state does not match the sign-in that was started", () => {
    expect(
      parseAuthCallback(`${NATIVE_AUTH_CALLBACK}#access_token=a&refresh_token=r&state=other`, "s1")
        .kind,
    ).toBe("error");
  });

  it("ignores a link when no sign-in is pending", () => {
    expect(
      parseAuthCallback(`${NATIVE_AUTH_CALLBACK}#access_token=a&refresh_token=r`, null),
    ).toEqual({ kind: "ignored" });
  });

  it("ignores links for other addresses", () => {
    expect(parseAuthCallback("com.other.app://auth/callback#access_token=a", "s1")).toEqual({
      kind: "ignored",
    });
  });

  it("reports the provider's error", () => {
    expect(
      parseAuthCallback(
        `${NATIVE_AUTH_CALLBACK}?error=access_denied&error_description=Cancelled`,
        "s1",
      ),
    ).toEqual({ kind: "error", message: "Cancelled" });
  });
});
