import { useEffect, useRef } from "react";
import { decideBackAction } from "@/lib/back-navigation";

const GUARD_KEY = "ethioBackGuard";

function hasGuard(state: unknown): boolean {
  return typeof state === "object" && state !== null && GUARD_KEY in state;
}

/**
 * Keeps the phone's back button inside the app: one extra history entry sits
 * in front of the page, and stepping off it is turned into "go home" or
 * "press again to exit" before the entry is restored.
 */
export function useBackButton(options: {
  isHome: boolean;
  onGoHome: () => void;
  onWarnExit: () => void;
}) {
  const latest = useRef(options);
  latest.current = options;
  const lastHomeBackAt = useRef<number | null>(null);

  useEffect(() => {
    // Added on the first touch: browsers skip entries a page adds on its own.
    const addGuard = () => {
      if (hasGuard(window.history.state)) return;
      const current: unknown = window.history.state;
      const base = typeof current === "object" && current !== null ? current : {};
      window.history.pushState({ ...base, [GUARD_KEY]: true }, "");
    };

    const onPopState = (event: PopStateEvent) => {
      if (hasGuard(event.state)) return;
      const action = decideBackAction({
        isHome: latest.current.isHome,
        now: Date.now(),
        lastHomeBackAt: lastHomeBackAt.current,
      });
      if (action === "exit") {
        window.history.back();
        return;
      }
      window.history.forward();
      if (action === "go-home") {
        lastHomeBackAt.current = null;
        latest.current.onGoHome();
      } else {
        lastHomeBackAt.current = Date.now();
        latest.current.onWarnExit();
      }
    };

    window.addEventListener("pointerdown", addGuard, true);
    window.addEventListener("keydown", addGuard, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("pointerdown", addGuard, true);
      window.removeEventListener("keydown", addGuard, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);
}
