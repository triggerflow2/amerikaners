import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { Star } from "../home/Star";
import { AuthModal } from "./AuthModal";

const navButtonClass =
  "border border-brass/35 px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-parchment/85 transition-colors hover:border-brass hover:text-brass aria-[current=page]:border-brass aria-[current=page]:bg-brass/15 aria-[current=page]:text-brass";

function NavButton({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className={navButtonClass}>
      {children}
    </Link>
  );
}

export function Header({ onMenu }: { onMenu?: () => void }) {
  const { user, loading, signOut } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signup");

  return (
    <nav className="relative flex items-center justify-between">
      {/* Left: logo */}
      <div className="flex items-center gap-4">
        {onMenu && (
          <button
            type="button"
            onClick={onMenu}
            aria-label="Open menu"
            className="flex flex-col gap-1.5 p-2 lg:hidden"
          >
            <span className="block h-0.5 w-6 bg-parchment" />
            <span className="block h-0.5 w-6 bg-parchment" />
            <span className="block h-0.5 w-4 bg-flag-red" />
          </button>
        )}
        <Link to="/" className="flex items-center gap-3">
          <Star className="h-5 w-5 text-flag-red" />
          <span className="display text-xl tracking-[0.22em] text-parchment">Amerikaners</span>
        </Link>
      </div>

      {/* Center: main menu */}
      <div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-3 lg:flex">
        <NavButton to="/refugee-program">Refugee Program</NavButton>
        <NavButton to="/resources">Resources</NavButton>
        <NavButton to="/american-life">American Life</NavButton>
        <NavButton to="/work-finance">Work &amp; Finance</NavButton>
      </div>

      {/* Right: stories + account */}
      <div className="flex items-center gap-4 md:gap-5">
        <div className="hidden md:block">
          <NavButton to="/stories">Stories</NavButton>
        </div>
        {!loading && user && (
          <>
            <Link to="/dashboard" className="eyebrow transition-colors hover:text-parchment">
              My account
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-flag-red"
            >
              Sign out
            </button>
          </>
        )}
        {!loading && !user && (
          <>
            <button
              type="button"
              onClick={() => {
                setAuthTab("signin");
                setAuthOpen(true);
              }}
              className="hidden font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-parchment sm:inline"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab("signup");
                setAuthOpen(true);
              }}
              className="cut-tl bg-flag-red px-5 py-2.5 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5"
              style={{ boxShadow: "var(--shadow-glow-red)" }}
            >
              Get started
            </button>
          </>
        )}
      </div>

      <AuthModal open={authOpen} initialTab={authTab} onClose={() => setAuthOpen(false)} />
    </nav>
  );
}
