import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import {
  emptyIncidentReport,
  evidenceOptions,
  getMyIncidentReport,
  impactOptions,
  involvedOptions,
  motivationOptions,
  placeTypeOptions,
  saveIncidentDraft,
  type IncidentReport,
} from "@/lib/incidentReports";
import { ChipMulti, ChoiceGroup, Field, StepShell, inputClass } from "../eligibility/primitives";

const STEPS = [
  "Who",
  "When",
  "Where",
  "What happened",
  "Involved",
  "Why",
  "Impact",
  "Afterwards",
  "Documentation",
  "Submit",
] as const;

export function IncidentBuilder({
  reportId,
  onExit,
}: {
  reportId: number | null;
  onExit: () => void;
}) {
  const { user } = useAuth();
  const [report, setReport] = useState<IncidentReport | null>(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    if (reportId) {
      getMyIncidentReport(reportId)
        .then((r) => r && setReport(r))
        .catch((e) => setError(e instanceof Error ? e.message : "Could not load this draft."))
        .finally(() => setLoading(false));
    } else {
      setReport(emptyIncidentReport(user.id));
      setLoading(false);
    }
  }, [reportId, user]);

  const patch = useCallback((p: Partial<IncidentReport>) => {
    setReport((prev) => (prev ? { ...prev, ...p } : prev));
  }, []);

  const goTo = useCallback(
    async (next: number) => {
      if (!report || !user) return;
      const clamped = Math.max(0, Math.min(next, STEPS.length - 1));
      setStep(clamped);
      setBusy(true);
      try {
        const saved = await saveIncidentDraft(report);
        setReport(saved);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not save your draft.");
      } finally {
        setBusy(false);
      }
    },
    [report, user],
  );

  const handleSubmit = async () => {
    setBusy(true);
    setError(null);
    try {
      await saveIncidentDraft({
        ...report!,
        status: "submitted",
        submitted_at: new Date().toISOString(),
      });
      onExit();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Submission failed.");
    } finally {
      setBusy(false);
    }
  };

  if (loading || !report || !user) {
    return <p className="eyebrow">{loading ? "Loading…" : "You need to sign in."}</p>;
  }

  const canContinue =
    step === 0
      ? report.on_behalf !== null &&
        (report.on_behalf === "myself" || (report.affected_description?.trim().length ?? 0) > 2)
      : step === 3
        ? report.narrative.trim().length >= 20
        : true;

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-x-5 gap-y-2">
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => i < step && void goTo(i)}
            className={`font-mono text-[0.58rem] uppercase tracking-[0.18em] transition-colors ${
              i === step
                ? "text-flag-red"
                : i < step
                  ? "text-brass hover:text-parchment"
                  : "text-muted-foreground opacity-60"
            }`}
          >
            {String(i + 1).padStart(2, "0")} · {label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-6 border-l-2 border-flag-red bg-navy px-4 py-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-flag-red">
          {error}
        </p>
      )}

      <motion.div
        key={step}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {step === 0 && (
          <StepShell step={1} total={STEPS.length} title="Who are you reporting this incident for?">
            <div className="max-w-xl space-y-8">
              <ChoiceGroup
                name="on_behalf"
                options={[
                  { value: "myself", label: "Myself" },
                  { value: "someone_else", label: "Someone else" },
                  { value: "myself_and_other", label: "Myself and someone else" },
                ]}
                value={report.on_behalf}
                onChange={(v) =>
                  patch({
                    on_behalf: v as IncidentReport["on_behalf"],
                    ...(v === "myself" ? { affected_description: null } : {}),
                  })
                }
              />
              {report.on_behalf && report.on_behalf !== "myself" && (
                <Field label="Who was affected?" htmlFor="ir-affected">
                  <textarea
                    id="ir-affected"
                    rows={3}
                    value={report.affected_description ?? ""}
                    onChange={(e) => patch({ affected_description: e.target.value })}
                    placeholder="e.g. My brother and his family in Bethlehem"
                    className={`${inputClass} leading-relaxed`}
                  />
                </Field>
              )}
            </div>
          </StepShell>
        )}

        {step === 1 && (
          <StepShell step={2} total={STEPS.length} title="When did it happen?">
            <div className="max-w-xl space-y-8">
              <ChoiceGroup
                name="when_known"
                label="Is the date known?"
                options={[
                  { value: "exact", label: "Exact date" },
                  { value: "approximate", label: "Approximate date" },
                  { value: "range", label: "Date range" },
                  { value: "unknown", label: "I don't know" },
                ]}
                value={report.when_known}
                onChange={(v) =>
                  patch({ when_known: v, ...(v === "unknown" ? { when_text: null } : {}) })
                }
              />
              {report.when_known && report.when_known !== "unknown" && (
                <Field
                  label={
                    report.when_known === "range"
                      ? "The date range (e.g. March–June 2025)"
                      : report.when_known === "exact"
                        ? "The date it happened"
                        : "Approximately when"
                  }
                  htmlFor="ir-when"
                >
                  <input
                    id="ir-when"
                    value={report.when_text ?? ""}
                    onChange={(e) => patch({ when_text: e.target.value })}
                    placeholder="e.g. 14 March 2025"
                    className={inputClass}
                  />
                </Field>
              )}
            </div>
          </StepShell>
        )}

        {step === 2 && (
          <StepShell step={3} total={STEPS.length} title="Where did it happen?">
            <div className="max-w-xl space-y-8">
              <div className="grid grid-cols-2 gap-4">
                <Field label="Province (optional)" htmlFor="ir-province">
                  <input
                    id="ir-province"
                    value={report.province ?? ""}
                    onChange={(e) => patch({ province: e.target.value })}
                    className={inputClass}
                  />
                </Field>
                <Field label="City / town (optional)" htmlFor="ir-city">
                  <input
                    id="ir-city"
                    value={report.city ?? ""}
                    onChange={(e) => patch({ city: e.target.value })}
                    className={inputClass}
                  />
                </Field>
              </div>
              <ChoiceGroup
                name="place_type"
                label="What kind of place was it?"
                options={placeTypeOptions}
                value={report.place_type}
                onChange={(v) => patch({ place_type: v })}
              />
            </div>
          </StepShell>
        )}

        {step === 3 && (
          <StepShell step={4} total={STEPS.length} title="What happened?">
            <div className="max-w-3xl">
              <textarea
                rows={12}
                value={report.narrative}
                onChange={(e) => patch({ narrative: e.target.value })}
                placeholder="Describe what happened…"
                className={`${inputClass} leading-relaxed`}
              />
              <p className="mt-4 font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.12em] text-brass-dim">
                Please describe what happened in your own words. Include anything you believe is
                important — what happened, who was present, and what happened afterwards.
              </p>
            </div>
          </StepShell>
        )}

        {step === 4 && (
          <StepShell step={5} total={STEPS.length} title="Who was involved?">
            <ChipMulti
              label="Select everyone that applies"
              options={involvedOptions}
              values={report.involved}
              onChange={(v) => patch({ involved: v })}
            />
          </StepShell>
        )}

        {step === 5 && (
          <StepShell step={6} total={STEPS.length} title="Why do you believe this happened?">
            <div className="space-y-8">
              <ChipMulti
                label="What do you believe the reason was?"
                options={motivationOptions}
                values={report.motivation}
                onChange={(v) => patch({ motivation: v })}
              />
              <Field
                label="What makes you believe this was the reason? (optional)"
                htmlFor="ir-motivation-detail"
              >
                <textarea
                  id="ir-motivation-detail"
                  rows={4}
                  value={report.motivation_detail ?? ""}
                  onChange={(e) => patch({ motivation_detail: e.target.value })}
                  placeholder='e.g. "My employer told me the position had to go to someone of a particular racial category."'
                  className={`${inputClass} leading-relaxed`}
                />
              </Field>
            </div>
          </StepShell>
        )}

        {step === 6 && (
          <StepShell step={7} total={STEPS.length} title="What was the impact?">
            <ChipMulti
              label="Select everything that applies"
              options={impactOptions}
              values={report.impacts}
              onChange={(v) => patch({ impacts: v })}
            />
          </StepShell>
        )}

        {step === 7 && (
          <StepShell
            step={8}
            total={STEPS.length}
            title="What happened afterwards?"
            intro="Tell us what happened after the incident, if anything."
          >
            <div className="max-w-3xl">
              <textarea
                rows={7}
                value={report.aftermath ?? ""}
                onChange={(e) => patch({ aftermath: e.target.value })}
                placeholder='e.g. "I reported it to SAPS but never heard anything."'
                className={`${inputClass} leading-relaxed`}
              />
            </div>
          </StepShell>
        )}

        {step === 8 && (
          <StepShell
            step={9}
            total={STEPS.length}
            title="Supporting documentation"
            intro="Do you have anything that could help support your account? You can provide these later — this is not a blocker."
          >
            <div className="space-y-8">
              <ChipMulti
                label="What do you have?"
                options={evidenceOptions}
                values={report.evidence}
                onChange={(v) => patch({ evidence: v })}
              />
              <Field label="Notes about your documentation (optional)" htmlFor="ir-evidence-note">
                <textarea
                  id="ir-evidence-note"
                  rows={4}
                  value={report.evidence_note ?? ""}
                  onChange={(e) => patch({ evidence_note: e.target.value })}
                  placeholder='e.g. "I have the police report but it is at home."'
                  className={`${inputClass} leading-relaxed`}
                />
              </Field>
            </div>
          </StepShell>
        )}

        {step === 9 && (
          <StepShell
            step={10}
            total={STEPS.length}
            title="Review and submit"
            intro="Your report is documented privately by Amerikaners. It is not published anywhere, and submitting it does not replace reporting to the police or to official USRAP channels."
          >
            <ul className="max-w-2xl border border-border">
              {[
                ["Reporting for", report.on_behalf?.replace(/_/g, " ") ?? "—"],
                [
                  "When",
                  `${report.when_known ?? "—"}${report.when_text ? ` · ${report.when_text}` : ""}`,
                ],
                ["Where", [report.city, report.province].filter(Boolean).join(", ") || "—"],
                ["Place type", report.place_type?.replace(/_/g, " ") ?? "—"],
                [
                  "What happened",
                  report.narrative.slice(0, 140) + (report.narrative.length > 140 ? "…" : ""),
                ],
                ["Involved", report.involved.join(", ") || "—"],
                ["Impact", report.impacts.join(", ") || "—"],
                ["Afterwards", report.aftermath || "—"],
                ["Evidence", report.evidence.join(", ") || "None recorded yet"],
              ].map(([label, value]) => (
                <li
                  key={label}
                  className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border px-5 py-3.5 last:border-b-0"
                >
                  <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
                    {label}
                  </span>
                  <span className="max-w-md text-sm text-parchment">{value}</span>
                </li>
              ))}
            </ul>
          </StepShell>
        )}

        {/* Nav */}
        <div className="mt-12 flex flex-wrap items-center gap-5">
          {step > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void goTo(step - 1)}
              className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-parchment disabled:opacity-50"
            >
              ← Back
            </button>
          )}
          {step < STEPS.length - 1 && (
            <button
              type="button"
              disabled={busy || !canContinue}
              onClick={() => void goTo(step + 1)}
              className="cut-tl bg-flag-red px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
            >
              Continue →
            </button>
          )}
          {step === STEPS.length - 1 && (
            <>
              {report.status === "submitted" ? (
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-emerald-400">
                  ✓ Submitted
                </span>
              ) : (
                <button
                  type="button"
                  disabled={busy || report.narrative.trim().length < 20}
                  onClick={() => void handleSubmit()}
                  className="cut-tl bg-flag-red px-8 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5 disabled:opacity-50"
                >
                  Submit incident report
                </button>
              )}
            </>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onExit}
            className="ml-auto font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-parchment disabled:opacity-50"
          >
            Exit — draft saves automatically
          </button>
        </div>
      </motion.div>
    </div>
  );
}
