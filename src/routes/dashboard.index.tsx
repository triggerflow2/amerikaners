import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import {
  computeReadiness,
  loadEligibility,
  type EligibilityProfile,
  type Incident,
} from "@/lib/eligibility";
import { Star } from "@/components/home/Star";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [{ title: "Overview — Amerikaners" }],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<EligibilityProfile | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadEligibility()
      .then(({ profile, incidents }) => {
        setProfile(profile);
        setIncidents(incidents);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const displayName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const readiness = profile ? computeReadiness(profile, incidents) : null;
  const started =
    profile !== null && (profile.nationality !== null || profile.status === "complete");

  return (
    <div>
      <span className="flex items-center gap-3">
        <Star className="h-5 w-5 text-flag-red" />
        <span className="eyebrow">My account</span>
      </span>
      <h1 className="display mt-5 text-[clamp(2rem,5vw,4rem)] text-parchment">
        Welcome{displayName ? `, ${displayName}` : ""}
      </h1>
      <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />

      {/* Application readiness */}
      <div
        className="cut-panel relative mt-12 max-w-3xl bg-card p-9"
        style={{ boxShadow: "var(--shadow-panel)" }}
      >
        <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
        <p className="eyebrow">Application readiness</p>

        {!loaded ? (
          <p className="mt-6 eyebrow">Checking&hellip;</p>
        ) : readiness && started ? (
          <>
            <div className="mt-6 flex items-end justify-between gap-6">
              <p className="display text-5xl text-parchment">{readiness.percent}%</p>
              <Link
                to="/dashboard/eligibility"
                className="mb-1 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-brass transition-colors hover:text-parchment"
              >
                Continue →
              </Link>
            </div>
            <div className="mt-4 h-px w-full bg-border" aria-hidden="true">
              <div
                className="h-px bg-flag-red transition-all duration-700"
                style={{ width: `${readiness.percent}%` }}
              />
            </div>
            <ul className="mt-8 space-y-4">
              {readiness.rows.map((row) => (
                <li key={row.label} className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      row.state === "done"
                        ? "bg-emerald-400"
                        : row.state === "partial"
                          ? "bg-brass"
                          : "bg-border"
                    }`}
                  />
                  <span className="text-sm text-parchment">{row.label}</span>
                  <span className="ml-auto font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">
                    {row.detail}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <p className="mt-6 text-2xl leading-tight text-parchment">
              Start with your eligibility check.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
              A short guided assessment checks your answers against the published USRAP criteria and
              helps you prepare for the official intake process. It takes a few minutes and saves as
              you go.
            </p>
            <Link
              to="/dashboard/eligibility"
              className="cut-tl mt-8 inline-flex bg-flag-red px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5"
              style={{ boxShadow: "var(--shadow-glow-red)" }}
            >
              Start eligibility check →
            </Link>
          </>
        )}
      </div>

      <p className="mt-10 max-w-xl font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.14em] text-brass-dim">
        Access to the USRAP is free &mdash; no fees, no favours. Ever. Report fraud from any page
        via the footer link.
      </p>
    </div>
  );
}
