import { createFileRoute } from "@tanstack/react-router";
import { Star } from "@/components/home/Star";
import { ResourceLibrary } from "@/components/resources/ResourceLibrary";

export const Route = createFileRoute("/dashboard/resources")({
  head: () => ({ meta: [{ title: "Resources — Amerikaners" }] }),
  component: DashboardResources,
});

function DashboardResources() {
  return (
    <div>
      <span className="flex items-center gap-3">
        <Star className="h-5 w-5 text-flag-red" />
        <span className="eyebrow">Resource library</span>
      </span>
      <h1 className="display mt-5 text-[clamp(2rem,5vw,4rem)] text-parchment">Resources</h1>
      <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
      <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Your checklists here stay in sync with your journey. The full library &mdash; including
        arrival and long-term stages &mdash; lives on the{" "}
        <a href="/resources" className="text-brass transition-colors hover:text-parchment">
          Resources page →
        </a>
      </p>

      <div className="mt-12">
        <ResourceLibrary compact />
      </div>
    </div>
  );
}
