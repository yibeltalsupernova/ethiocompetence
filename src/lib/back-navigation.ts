/** How long after the first back press a second one closes the app. */
export const EXIT_WINDOW_MS = 2000;

export type BackAction = "go-home" | "warn" | "exit";

/**
 * Decides what the phone's back button does on the main screen:
 * anywhere else it returns to the home (Study) tab, and on home it
 * only leaves the app on a second press shortly after the first.
 */
export function decideBackAction(input: {
  isHome: boolean;
  now: number;
  lastHomeBackAt: number | null;
}): BackAction {
  if (!input.isHome) return "go-home";
  if (input.lastHomeBackAt !== null && input.now - input.lastHomeBackAt <= EXIT_WINDOW_MS) {
    return "exit";
  }
  return "warn";
}
