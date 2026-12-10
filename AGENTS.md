<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Architecture Decisions

- **Android-first PWA shell with Cloud + Offline Guest state (`src/hooks/use-ethiocivil-store.ts`)**: Signed-in users sync study progress, highlights, bookmarks, notes, exam history, and support messages to Lovable Cloud with per-user RLS; guest visitors use offline localStorage without blocking preview access.
- **Server-side premium guard (`src/lib/ethiocivil-server.ts` + DB trigger)**: Client updates to `profiles.is_premium` are rejected by a Postgres trigger; payment endpoints are paused via the shared availability guard without altering historical membership.
- **Manual Telebirr test review**: Keep test requests separate from real receipts, with owner-scoped reads, protected `user_roles` approvers, and an atomic pending-only review function; test records must never be treated as verified provider payments.
- **Pure quiz & exam domain engine (`src/lib/ethiocivil-engine.ts`)**: Keep quiz-gate evaluation, exam generation, timing, scoring, and Zod input validation in pure functions so rules stay directly unit-testable.

- **Temporary payment pause**: Keep payment availability in a shared browser-safe module; exam access ignores premium while paused, payment UI is unmounted, and all payment server functions reject before accessing records, preserving history for later restoration.
- **Shuffle at build time in the engine**: Unit checks and exams shuffle question order and answer order when the question list is built (injectable `rng`), permuting both languages together, so screens and scoring keep reading `answer` unchanged.
- **Back button via one guard history entry (`src/hooks/use-back-button.ts`)**: Tabs are state, not routes, so the main screen keeps a single guard entry (added on first touch, restored with `history.forward()`) and the pure `decideBackAction` picks go-home / warn / exit; never re-push entries on popstate, browsers skip entries added without a touch.
- **Splash is server-rendered CSS in the root (`src/components/SplashScreen.tsx`)**: It must paint before the app's code loads, so animation lives in `src/styles.css` and the component only times the fade-out.
- **Native Google sign-in is a separate path (`src/lib/native-google-auth.ts`)**: Only when `Capacitor.isNativePlatform()` is true, sign-in opens the broker URL in the system browser and returns through the package-scheme deep link handled in the root; the WebView blocks Google, and the web flow must stay untouched. Capacitor plugins are imported dynamically so web and server rendering never load them.
