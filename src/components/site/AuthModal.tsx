import { useEffect, useState, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase";
import { Star } from "../home/Star";

type AuthModalProps = {
  open: boolean;
  initialTab?: "signin" | "signup";
  onClose: () => void;
};

const inputClass =
  "w-full border border-border bg-navy-deep px-4 py-3 text-sm text-parchment placeholder:text-muted-foreground focus:border-brass focus:outline-none";

const labelClass = "mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.24em] text-brass";

export function AuthModal({ open, initialTab = "signup", onClose }: AuthModalProps) {
  const [tab, setTab] = useState<"signin" | "signup">(initialTab);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setError(null);
      setNotice(null);
    }
  }, [open, initialTab]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const switchTab = (next: "signin" | "signup") => {
    setTab(next);
    setError(null);
    setNotice(null);
  };

  const handleSignUp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const data = new FormData(e.currentTarget);
    const firstName = String(data.get("firstName") ?? "").trim();
    const lastName = String(data.get("lastName") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    setBusy(true);
    const { error: err } = await getSupabase().auth.signUp({
      email,
      password,
      options: { data: { first_name: firstName, last_name: lastName } },
    });
    setBusy(false);

    if (err) {
      setError(err.message);
      return;
    }
    setNotice(
      "Check your inbox — we've sent you a confirmation link to verify your email address.",
    );
  };

  const handleSignIn = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    setBusy(true);
    const { error: err } = await getSupabase().auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);

    if (err) {
      setError(err.message);
      return;
    }
    onClose();
  };

  const handleForgotPassword = async () => {
    setError(null);
    setNotice(null);
    const email = window.prompt("Enter your account email address:");
    if (!email) return;

    setBusy(true);
    const { error: err } = await getSupabase().auth.resetPasswordForEmail(email);
    setBusy(false);

    if (err) {
      setError(err.message);
      return;
    }
    setNotice("Password reset link sent — check your inbox.");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy-deep/85 px-4 py-10 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={tab === "signin" ? "Sign in" : "Sign up"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="cut-panel relative w-full max-w-md bg-card p-9"
        style={{ boxShadow: "var(--shadow-panel)" }}
      >
        <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-6 top-7 font-mono text-sm text-muted-foreground transition-colors hover:text-flag-red"
        >
          ✕
        </button>

        <span className="flex items-center gap-3">
          <Star className="h-5 w-5 text-flag-red" />
          <span className="eyebrow">{tab === "signin" ? "Welcome back" : "Join us"}</span>
        </span>
        <h2 className="display mt-5 text-3xl text-parchment">
          {tab === "signin" ? "Sign in" : "Get started"}
        </h2>

        {/* Tabs */}
        <div className="mt-8 grid grid-cols-2 gap-px border border-border bg-border">
          {(
            [
              ["signin", "Sign in"],
              ["signup", "Sign up"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => switchTab(key)}
              className={`py-3 font-mono text-[0.65rem] uppercase tracking-[0.22em] transition-colors ${
                tab === key
                  ? "bg-flag-red text-parchment"
                  : "bg-navy-deep text-muted-foreground hover:text-parchment"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {notice && (
          <p className="mt-6 border-l-2 border-brass bg-navy-deep px-4 py-3 font-mono text-[0.7rem] uppercase leading-relaxed tracking-[0.12em] text-brass">
            {notice}
          </p>
        )}
        {error && (
          <p className="mt-6 border-l-2 border-flag-red bg-navy-deep px-4 py-3 font-mono text-[0.7rem] uppercase leading-relaxed tracking-[0.12em] text-flag-red">
            {error}
          </p>
        )}

        {tab === "signup" ? (
          <form onSubmit={handleSignUp} className="mt-7 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="su-first" className={labelClass}>
                  Name
                </label>
                <input
                  id="su-first"
                  name="firstName"
                  required
                  autoComplete="given-name"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="su-last" className={labelClass}>
                  Surname
                </label>
                <input
                  id="su-last"
                  name="lastName"
                  required
                  autoComplete="family-name"
                  className={inputClass}
                />
              </div>
            </div>
            <div>
              <label htmlFor="su-email" className={labelClass}>
                Email
              </label>
              <input
                id="su-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="su-password" className={labelClass}>
                Password
              </label>
              <input
                id="su-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="cut-tl w-full bg-flag-red py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
            >
              {busy ? "Creating account…" : "Create account"}
            </button>
            <p className="font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground">
              Access is free &mdash; no fees, no favours. Ever.
            </p>
          </form>
        ) : (
          <form onSubmit={handleSignIn} className="mt-7 space-y-5">
            <div>
              <label htmlFor="si-email" className={labelClass}>
                Email
              </label>
              <input
                id="si-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="si-password" className={labelClass}>
                Password
              </label>
              <input
                id="si-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="cut-tl w-full bg-flag-red py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
            >
              {busy ? "Signing in…" : "Sign in"}
            </button>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-brass transition-colors hover:text-parchment"
            >
              Forgot password?
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
