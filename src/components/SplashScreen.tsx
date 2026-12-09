import { useEffect, useState } from "react";
import markAsset from "@/assets/ethio-mark.webp.asset.json";

const MIN_VISIBLE_MS = 2500;
const FADE_MS = 450;

export const SPLASH_MARK_URL = markAsset.url;

/** Full-screen start-up screen: stays for about 2.5s and until the app is ready, then fades out. */
export function SplashScreen() {
  const [phase, setPhase] = useState<"visible" | "leaving" | "gone">("visible");

  useEffect(() => {
    // This effect runs once the app is interactive; keep the splash up for the rest of its minimum time.
    const remaining = Math.max(0, MIN_VISIBLE_MS - performance.now());
    const leave = window.setTimeout(() => setPhase("leaving"), remaining);
    const remove = window.setTimeout(() => setPhase("gone"), remaining + FADE_MS);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(remove);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`splash ${phase === "leaving" ? "splash-leaving" : ""}`}
      role="status"
      aria-label="Loading"
      data-testid="splash"
    >
      <div className="splash-mark">
        <img src={markAsset.url} alt="" width={220} height={220} fetchPriority="high" />
      </div>
      <p className="splash-name">
        <b>Ethio</b>Competence
      </p>
      <div className="splash-bar">
        <i />
      </div>
    </div>
  );
}
