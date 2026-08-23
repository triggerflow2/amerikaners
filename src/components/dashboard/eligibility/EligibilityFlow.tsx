import { useEffect, useMemo, useState } from "react";
import {
  computeReadiness,
  deleteIncident as dbDeleteIncident,
  emptyIncident,
  loadEligibility,
  saveIncident as dbSaveIncident,
  saveProfile,
  type EligibilityProfile,
  type Incident,
} from "@/lib/eligibility";
import { ChipMulti, ChoiceGroup, Field, StepShell, inputClass } from "./primitives";

type StepId =
  | "nationality"
  | "stop_nationality"
  | "location"
  | "stop_location"
  | "age"
  | "ethnicity"
  | "incident"
  | "story"
  | "result";

const TOTAL_STEPS = 6;

const stepNumbers: Record<StepId, number> = {
  nationality: 1,
  stop_nationality: 1,
  location: 2,
  stop_location: 2,
  age: 3,
  ethnicity: 4,
  incident: 5,
  story: 6,
  result: 6,
};

const involvedOptions = [
  "Government official / institution",
  "Police / law enforcement",
  "Employer / workplace",
  "School / university",
  "Private individual(s)",
  "Organized group",
  "Other",
];

const groundsOptions = [
  "My race",
  "My ethnicity",
  "My religion",
  "My nationality",
  "My political views",
  "Membership of a particular social group",
  "I'm unsure",
];

const impactOptions = [
  "Physical harm",
  "Threats",
  "Loss of employment/income",
  "Property-related harm",
  "Discrimination",
  "Intimidation",
  "Forced relocation",
  "Fear for my family's safety",
  "Other",
];

const evidenceOptions = [
  "Police report",
  "Case number",
  "Medical records",
  "Photographs/video",
  "Messages/emails",
  "Witnesses",
  "News reports",
  "Employment records",
  "Property records",
  "None",
  "Other",
];

function derivedStep(profile: EligibilityProfile): StepId {
  if (profile.nationality === null) return "nationality";
  if (profile.nationality === "no") return "stop_nationality";
  if (profile.location === null) return "location";
  if (profile.location !== "south_africa") return "stop_location";
  if (profile.age === null) return "age";
  if (profile.ethnicity === null) return "ethnicity";
  if (profile.has_incident === null) return "incident";
  if (profile.has_incident === "yes") return "story";
  return "result";
}

type Outcome = "eligible" | "not_eligible" | "review";

function outcomeOf(profile: EligibilityProfile): Outcome {
  if (profile.ethnicity === "neither") return "not_eligible";
  if (profile.has_incident === "no") return "not_eligible";
  if (profile.ethnicity === "unsure" || profile.has_incident === "unsure") return "review";
  return "eligible";
}

export function EligibilityFlow() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<EligibilityProfile | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [viewStep, setViewStep] = useState<StepId | null>(null);
  const [ageInput, setAgeInput] = useState("");
  const [draft, setDraft] = useState(emptyIncident());
  const [editingId, setEditingId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadEligibility()
      .then(({ profile, incidents }) => {
        setProfile(profile);
        setIncidents(incidents);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const readiness = useMemo(
    () => (profile ? computeReadiness(profile, incidents) : null),
    [profile, incidents],
  );

  if (loading) {
    return <p className="eyebrow">Loading your assessment&hellip;</p>;
  }
  if (!profile || !readiness) {
    return (
      <p className="border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-flag-red">
        {error ?? "Could not load your assessment."}
      </p>
    );
  }

  const step: StepId = viewStep ?? derivedStep(profile);

  const patchProfile = async (patch: Partial<EligibilityProfile>) => {
    setError(null);
    const next = { ...profile, ...patch };
    setProfile(next);
    try {
      await saveProfile(patch);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save your answer.");
    }
  };

  const answer = async (patch: Partial<EligibilityProfile>) => {
    setViewStep(null);
    await patchProfile(patch);
  };

  const persistIncident = async () => {
    if (draft.narrative.trim().length < 20) {
      setError("Please describe what happened in at least a sentence or two.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const saved = await dbSaveIncident(draft);
      setIncidents((prev) => {
        const others = prev.filter((i) => i.id !== saved.id);
        return [...others, saved].sort((a, b) => (a.id ?? 0) - (b.id ?? 0));
      });
      setDraft(emptyIncident());
      setEditingId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save this account.");
    } finally {
      setBusy(false);
    }
  };

  const removeIncident = async (id: number) => {
    setBusy(true);
    setError(null);
    try {
      await dbDeleteIncident(id);
      setIncidents((prev) => prev.filter((i) => i.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove this account.");
    } finally {
      setBusy(false);
    }
  };

  const finishStory = async () => {
    setViewStep(null);
    await patchProfile({ status: "complete" });
  };

  /* ---------- Stop screens ---------- */

  if (step === "stop_nationality") {
    return (
      <StopScreen
        title="This program is for South African nationals"
        body="Based on the published criteria, this initiative is currently intended for South African nationals. If your circumstances change, you can update your answers at any time."
        onBack={() => setViewStep("nationality")}
      />
    );
  }

  if (step === "stop_location") {
    return (
      <StopScreen
        title="Processing takes place within South Africa"
        body="The current initiative does not anticipate out-of-country processing of South African nationals. If you return to South Africa, or your circumstances change, you can update your answers at any time."
        onBack={() => setViewStep("location")}
      />
    );
  }

  /* ---------- Result screen ---------- */

  if (step === "result") {
    return (
      <ResultScreen
        profile={profile}
        incidents={incidents}
        readiness={readiness}
        onEdit={(target) => setViewStep(target)}
      />
    );
  }

  /* ---------- Guided steps ---------- */

  return (
    <div>
      <div className="mb-8 h-px w-full max-w-md bg-border" aria-hidden="true">
        <div
          className="h-px bg-flag-red transition-all duration-500"
          style={{ width: `${(stepNumbers[step] / TOTAL_STEPS) * 100}%` }}
        />
      </div>

      {error && (
        <p className="mb-6 border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.7rem] uppercase leading-relaxed tracking-[0.12em] text-flag-red">
          {error}
        </p>
      )}

      {step === "nationality" && (
        <StepShell
          step={1}
          total={TOTAL_STEPS}
          title="Nationality"
          intro="Let's establish whether you appear to meet the basic published criteria before you begin the official application."
        >
          <ChoiceGroup
            name="nationality"
            label="Are you currently a South African national?"
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ]}
            value={profile.nationality}
            onChange={(v) => void answer({ nationality: v })}
          />
        </StepShell>
      )}

      {step === "location" && (
        <StepShell step={2} total={TOTAL_STEPS} title="Where you live">
          <ChoiceGroup
            name="location"
            label="Where do you currently live?"
            options={[
              { value: "south_africa", label: "South Africa" },
              { value: "united_states", label: "United States", hint: "Out-of-country" },
              { value: "other", label: "Another country", hint: "Out-of-country" },
            ]}
            value={profile.location}
            onChange={(v) => void answer({ location: v })}
          />
        </StepShell>
      )}

      {step === "age" && (
        <StepShell
          step={3}
          total={TOTAL_STEPS}
          title="Your age"
          intro="Applicants are generally 18 or older. Minors may be referred together with a parent or guardian."
        >
          <form
            className="max-w-xs"
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number.parseInt(ageInput, 10);
              if (!Number.isNaN(n) && n > 0 && n < 120) void answer({ age: n });
            }}
          >
            <Field label="How old are you?" htmlFor="el-age">
              <input
                id="el-age"
                name="age"
                type="number"
                min={1}
                max={119}
                required
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value)}
                className={inputClass}
              />
            </Field>
            <button
              type="submit"
              className="cut-tl mt-6 bg-flag-red px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5"
            >
              Continue →
            </button>
          </form>
        </StepShell>
      )}

      {step === "ethnicity" && (
        <StepShell
          step={4}
          total={TOTAL_STEPS}
          title="Background"
          intro="This is one of the published criteria. Answer as honestly and precisely as you can — unsure is a valid answer."
        >
          <ChoiceGroup
            name="ethnicity"
            label="Which of the following best describes you?"
            options={[
              { value: "afrikaner", label: "Afrikaner" },
              {
                value: "racial_minority",
                label: "Member of another racial minority in South Africa",
              },
              { value: "neither", label: "Neither" },
              { value: "unsure", label: "I'm unsure" },
            ]}
            value={profile.ethnicity}
            onChange={(v) => void answer({ ethnicity: v })}
          />
        </StepShell>
      )}

      {step === "incident" && (
        <StepShell
          step={5}
          total={TOTAL_STEPS}
          title="Your experience"
          intro="The program requires a personal experience of persecution, or a well-founded fear of future persecution. We'll help you put that experience into words — in plain language, not legal terminology."
        >
          <ChoiceGroup
            name="has_incident"
            label="Have you personally experienced an incident that caused you to fear for your safety, freedom, livelihood, or ability to remain in South Africa?"
            options={[
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
              { value: "unsure", label: "I'm not sure" },
            ]}
            value={profile.has_incident}
            onChange={(v) => void answer({ has_incident: v })}
          />
        </StepShell>
      )}

      {step === "story" && (
        <StepShell
          step={6}
          total={TOTAL_STEPS}
          title="Tell your story"
          intro="Break it down piece by piece. This is not us deciding whether your claim is valid — it's helping you construct a clear, factual record for the official process."
        >
          <div className="space-y-10">
            {/* Saved accounts */}
            {incidents.length > 0 && editingId === null && draft.narrative === "" && (
              <ul className="space-y-4">
                {incidents.map((inc, i) => (
                  <li key={inc.id} className="border border-border bg-navy-deep p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-[0.65rem] uppercase tracking-[0.24em] text-brass">
                          Account {String(i + 1).padStart(2, "0")}
                          {inc.when_text && ` · ${inc.when_text}`}
                          {(inc.where_city || inc.where_province) &&
                            ` · ${[inc.where_city, inc.where_province].filter(Boolean).join(", ")}`}
                        </p>
                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                          {inc.narrative.length > 180
                            ? `${inc.narrative.slice(0, 180)}…`
                            : inc.narrative}
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(inc.id ?? null);
                            setDraft(inc);
                          }}
                          className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-brass transition-colors hover:text-parchment"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => inc.id != null && void removeIncident(inc.id)}
                          className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-flag-red disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Editor */}
            <div className="space-y-6 border border-border bg-navy-deep/50 p-6 md:p-8">
              <p className="eyebrow">
                {editingId !== null
                  ? "Edit account"
                  : incidents.length > 0
                    ? "Add another account"
                    : "New account"}
              </p>

              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="When did it happen?" htmlFor="inc-when">
                  <input
                    id="inc-when"
                    value={draft.when_text}
                    onChange={(e) => setDraft({ ...draft, when_text: e.target.value })}
                    placeholder="e.g. June 2025"
                    className={inputClass}
                  />
                </Field>
                <Field label="Province" htmlFor="inc-province">
                  <input
                    id="inc-province"
                    value={draft.where_province}
                    onChange={(e) => setDraft({ ...draft, where_province: e.target.value })}
                    placeholder="e.g. Gauteng"
                    className={inputClass}
                  />
                </Field>
                <Field label="City / town" htmlFor="inc-city">
                  <input
                    id="inc-city"
                    value={draft.where_city}
                    onChange={(e) => setDraft({ ...draft, where_city: e.target.value })}
                    placeholder="e.g. Pretoria"
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="What happened?" htmlFor="inc-narrative">
                <textarea
                  id="inc-narrative"
                  rows={6}
                  value={draft.narrative}
                  onChange={(e) => setDraft({ ...draft, narrative: e.target.value })}
                  placeholder="Tell us what happened in your own words. Don't worry about legal terminology."
                  className={`${inputClass} leading-relaxed`}
                />
              </Field>

              <ChipMulti
                label="Who was involved?"
                options={involvedOptions}
                values={draft.involved}
                onChange={(v) => setDraft({ ...draft, involved: v })}
              />
              <ChipMulti
                label="Why do you believe this happened to you?"
                options={groundsOptions}
                values={draft.grounds}
                onChange={(v) => setDraft({ ...draft, grounds: v })}
              />
              <ChipMulti
                label="What was the impact on you?"
                options={impactOptions}
                values={draft.impacts}
                onChange={(v) => setDraft({ ...draft, impacts: v })}
              />
              <ChipMulti
                label="Is there anything that could help document what happened?"
                options={evidenceOptions}
                values={draft.evidence}
                onChange={(v) => setDraft({ ...draft, evidence: v })}
              />

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void persistIncident()}
                  className="cut-tl bg-flag-red px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {busy ? "Saving…" : "Save this account"}
                </button>
                {editingId !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setDraft(emptyIncident());
                    }}
                    className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-parchment"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={busy || incidents.length === 0}
              onClick={() => void finishStory()}
              className="cut-tl w-full sm:w-auto sm:min-w-[280px] bg-secondary px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-colors hover:bg-flag-red disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continue →
            </button>
            {incidents.length === 0 && (
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-brass-dim">
                Save at least one account to continue.
              </p>
            )}
          </div>
        </StepShell>
      )}
    </div>
  );
}

/* ---------- Stop screen ---------- */

function StopScreen({ title, body, onBack }: { title: string; body: string; onBack: () => void }) {
  return (
    <div
      className="cut-panel relative max-w-2xl bg-card p-9"
      style={{ boxShadow: "var(--shadow-panel)" }}
    >
      <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
      <p className="eyebrow">Assessment paused</p>
      <h2 className="display mt-5 text-3xl text-parchment">{title}</h2>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground">{body}</p>
      <button
        type="button"
        onClick={onBack}
        className="mt-8 inline-flex items-center gap-3 border-b border-brass pb-1 font-mono text-xs uppercase tracking-[0.24em] text-brass transition-colors hover:text-parchment"
      >
        ← Update my answer
      </button>
    </div>
  );
}

/* ---------- Result screen ---------- */

function ResultScreen({
  profile,
  incidents,
  readiness,
  onEdit,
}: {
  profile: EligibilityProfile;
  incidents: Incident[];
  readiness: ReturnType<typeof computeReadiness>;
  onEdit: (step: StepId) => void;
}) {
  const outcome = outcomeOf(profile);

  const summary: { label: string; value: string; edit: StepId }[] = [
    {
      label: "South African national",
      value: profile.nationality === "yes" ? "Yes" : "No",
      edit: "nationality",
    },
    {
      label: "Currently lives in",
      value:
        profile.location === "south_africa"
          ? "South Africa"
          : profile.location === "united_states"
            ? "United States"
            : "Another country",
      edit: "location",
    },
    { label: "Age", value: String(profile.age), edit: "age" },
    {
      label: "Background",
      value:
        profile.ethnicity === "afrikaner"
          ? "Afrikaner"
          : profile.ethnicity === "racial_minority"
            ? "Member of another racial minority"
            : profile.ethnicity === "unsure"
              ? "Unsure"
              : "Neither",
      edit: "ethnicity",
    },
    {
      label: "Personal experience of persecution",
      value:
        profile.has_incident === "yes"
          ? `Yes — ${incidents.length} account${incidents.length === 1 ? "" : "s"} recorded`
          : profile.has_incident === "unsure"
            ? "Not sure yet"
            : "No",
      edit: "incident",
    },
  ];

  const headline =
    outcome === "eligible"
      ? "You appear to meet the initial published criteria"
      : outcome === "review"
        ? "Let's strengthen your preparation"
        : "You do not currently appear to meet the published criteria";

  const body =
    outcome === "eligible"
      ? "Based on your answers, you appear to meet the basic published criteria for referral. The next step is preparing for the official USRAP Intake Questionnaire — the government instrument that begins the actual process. Your assessment here does not determine refugee eligibility; that decision rests solely with the U.S. government."
      : outcome === "review"
        ? "Some of your answers need more clarity before we can check them against the published criteria. Review the flagged items below, or continue preparing your account — unsure answers can be updated at any time."
        : "Based on your current answers, you do not appear to meet one or more of the published criteria. You can review and update your answers below if your circumstances have changed or if something was answered incorrectly.";

  return (
    <div>
      <div
        className={`cut-panel relative bg-card p-9 ${outcome === "not_eligible" ? "" : ""}`}
        style={{ boxShadow: "var(--shadow-panel)" }}
      >
        <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
        <p className="eyebrow">Assessment complete</p>
        <h2 className="display mt-5 text-3xl text-parchment md:text-4xl">{headline}</h2>
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">{body}</p>

        {outcome === "eligible" && (
          <a
            href="https://za.usembassy.gov/refugee-admissions-program-for-south-africans/"
            target="_blank"
            rel="noreferrer noopener"
            className="cut-tl mt-8 inline-flex bg-flag-red px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5"
            style={{ boxShadow: "var(--shadow-glow-red)" }}
          >
            Official USRAP information →
          </a>
        )}

        <p className="mt-8 border-l-2 border-brass bg-navy-deep px-4 py-3 font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.12em] text-brass-dim">
          Note · On 19 August 2026 the U.S. Embassy acknowledged a technical problem affecting some
          applicants entering both national ID and passport details in the questionnaire. If you
          encounter this, retry with a single document.
        </p>
      </div>

      {/* Answer summary with edit links */}
      <div className="mt-10 border border-border">
        <p className="border-b border-border bg-navy px-6 py-4 eyebrow">Your answers</p>
        <ul>
          {summary.map((row) => (
            <li
              key={row.label}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4 last:border-b-0"
            >
              <span className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                {row.label}
              </span>
              <span className="flex items-center gap-5">
                <span className="text-sm text-parchment">{row.value}</span>
                <button
                  type="button"
                  onClick={() => onEdit(row.edit)}
                  className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-brass transition-colors hover:text-parchment"
                >
                  Edit
                </button>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Readiness snapshot */}
      <div className="mt-10">
        <p className="eyebrow">Application readiness</p>
        <div className="mt-5 grid gap-px border border-border bg-border sm:grid-cols-3">
          {readiness.rows.map((row) => (
            <div key={row.label} className="bg-navy-deep p-6">
              <span
                aria-hidden="true"
                className={`inline-block h-2.5 w-2.5 rounded-full ${
                  row.state === "done"
                    ? "bg-emerald-400"
                    : row.state === "partial"
                      ? "bg-brass"
                      : "bg-border"
                }`}
              />
              <p className="mt-4 text-sm text-parchment">{row.label}</p>
              <p className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">
                {row.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
