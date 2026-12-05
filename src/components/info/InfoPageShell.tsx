import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";

interface InfoPageShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function InfoPageShell({ title, description, children }: InfoPageShellProps) {
  return (
    <div className="android-backdrop min-h-screen px-4 py-4 sm:py-8">
      <div className="mx-auto max-w-[640px]">
        <header className="mb-5 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-primary transition hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" /> Back to the app
          </Link>
          <div className="flex items-center gap-2 text-sm font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-[11px] text-primary-foreground">
              ብቃት
            </span>
            <span className="hidden sm:inline">EthioCivil Prep</span>
          </div>
        </header>

        <main>
          <div className="mb-5">
            <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
          {children}
        </main>

        <footer className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-5 text-xs font-medium text-muted-foreground">
          <Link to="/contact" className="hover:text-primary hover:underline">
            Contact us
          </Link>
          <Link to="/privacy" className="hover:text-primary hover:underline">
            Privacy policy
          </Link>
          <span>Independent exam preparation guide</span>
        </footer>
      </div>
    </div>
  );
}
