import { createFileRoute } from "@tanstack/react-router";
import { Star } from "@/components/home/Star";
import { EligibilityFlow } from "@/components/dashboard/eligibility/EligibilityFlow";

export const Route = createFileRoute("/dashboard/eligibility")({
  head: () => ({
    meta: [{ title: "My Eligibility — Amerikaners" }],
  }),
  component: EligibilityPage,
});

function EligibilityPage() {
  return (
    <div>
      <span className="flex items-center gap-3">
        <Star className="h-5 w-5 text-flag-red" />
        <span className="eyebrow">USRAP eligibility check</span>
      </span>
      <h1 className="display mt-5 text-[clamp(2rem,5vw,4rem)] text-parchment">My Eligibility</h1>
      <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
      <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        This assessment checks your answers against the published criteria and helps you prepare for
        the official USRAP Intake Questionnaire. It does not determine refugee eligibility &mdash;
        that decision rests solely with the U.S. government. Your answers save automatically as you
        go.
      </p>

      <div className="mt-12">
        <EligibilityFlow />
      </div>
    </div>
  );
}
