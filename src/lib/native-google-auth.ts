import { Capacitor } from "@capacitor/core";
import { supabase } from "@/integrations/supabase/client";

/** Android package ID; its scheme is the deep link the system browser returns to. */
export const NATIVE_APP_ID = "com.yibenova.ethiocivili";
export const NATIVE_AUTH_CALLBACK = `${NATIVE_APP_ID}://auth/callback`;

/** Sign-in is started on the published site when the app's pages are bundled inside the Android app. */
const PUBLISHED_ORIGIN = "https://ethiocompetence.lovable.app";
const PENDING_KEY = "ethiocivil-native-google-signin";
const PENDING_MAX_AGE_MS = 10 * 60 * 1000;

export type AuthCallbackResult =
  | { kind: "ignored" }
  | { kind: "error"; message: string }
  | { kind: "tokens"; access_token: string; refresh_token: string };

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Reads the sign-in result from the deep link the browser returned to.
 * A link is only accepted while a sign-in started on this device is pending, and its
 * `state`, when present, must match the one that sign-in was started with.
 */
export function parseAuthCallback(url: string, expectedState: string | null): AuthCallbackResult {
  if (!url.toLowerCase().startsWith(NATIVE_AUTH_CALLBACK)) return { kind: "ignored" };
  if (!expectedState) return { kind: "ignored" };

  const rest = url.slice(NATIVE_AUTH_CALLBACK.length);
  const hashAt = rest.indexOf("#");
  const beforeHash = hashAt === -1 ? rest : rest.slice(0, hashAt);
  const queryAt = beforeHash.indexOf("?");
  const params = new URLSearchParams(queryAt === -1 ? "" : beforeHash.slice(queryAt + 1));
  if (hashAt !== -1) {
    new URLSearchParams(rest.slice(hashAt + 1)).forEach((value, key) => params.set(key, value));
  }

  const state = params.get("state");
  if (state !== null && state !== expectedState) {
    return { kind: "error", message: "Sign-in could not be verified. Please try again." };
  }
  if (params.get("error")) {
    return {
      kind: "error",
      message: params.get("error_description") || "Sign-in could not complete.",
    };
  }
  const access_token = params.get("access_token");
  const refresh_token = params.get("refresh_token");
  if (!access_token || !refresh_token) {
    return { kind: "error", message: "Sign-in could not complete. Please try again." };
  }
  return { kind: "tokens", access_token, refresh_token };
}

function generateState(): string {
  return [...crypto.getRandomValues(new Uint8Array(16))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function readPendingState(): string | null {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const pending = JSON.parse(raw) as { state?: unknown; startedAt?: unknown };
    if (typeof pending.state !== "string" || typeof pending.startedAt !== "number") return null;
    if (Date.now() - pending.startedAt > PENDING_MAX_AGE_MS) return null;
    return pending.state;
  } catch {
    return null;
  }
}

function signInOrigin(): string {
  const { protocol, hostname, origin } = window.location;
  return protocol === "https:" && hostname !== "localhost" ? origin : PUBLISHED_ORIGIN;
}

/** Opens Google sign-in in the phone's browser; the result comes back through the deep link. */
export async function startNativeGoogleSignIn(): Promise<void> {
  const state = generateState();
  window.localStorage.setItem(PENDING_KEY, JSON.stringify({ state, startedAt: Date.now() }));
  const params = new URLSearchParams({
    provider: "google",
    redirect_uri: NATIVE_AUTH_CALLBACK,
    state,
  });
  const { Browser } = await import("@capacitor/browser");
  await Browser.open({ url: `${signInOrigin()}/~oauth/initiate?${params.toString()}` });
}

interface NativeAuthHandlers {
  onSignedIn: () => void;
  onError: (message: string) => void;
}

/** Listens for the sign-in deep link in the Android app. Does nothing on the web. */
export async function registerNativeAuthListener(
  handlers: NativeAuthHandlers,
): Promise<() => void> {
  if (!isNativeApp()) return () => {};
  const [{ App }, { Browser }] = await Promise.all([
    import("@capacitor/app"),
    import("@capacitor/browser"),
  ]);

  async function handleUrl(url: string) {
    const result = parseAuthCallback(url, readPendingState());
    if (result.kind === "ignored") return;
    window.localStorage.removeItem(PENDING_KEY);
    try {
      await Browser.close();
    } catch {
      // Some Android versions close the browser tab on their own.
    }
    if (result.kind === "error") {
      handlers.onError(result.message);
      return;
    }
    const { error } = await supabase.auth.setSession({
      access_token: result.access_token,
      refresh_token: result.refresh_token,
    });
    if (error) {
      handlers.onError(error.message || "Sign-in could not complete.");
      return;
    }
    handlers.onSignedIn();
  }

  const listener = await App.addListener("appUrlOpen", ({ url }) => void handleUrl(url));
  // Covers Android restarting the app to deliver the link.
  const launch = await App.getLaunchUrl();
  if (launch?.url) void handleUrl(launch.url);
  return () => void listener.remove();
}
