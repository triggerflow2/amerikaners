import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { ResourceLibrary } from "@/components/resources/ResourceLibrary";

const title = "Resources — Your Journey to America | Amerikaners";
const description =
  "Everything you need to know before departure, after arrival, and on the path to permanent residency and citizenship. Free guidance from Amerikaners.";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  return (
    <main className="min-h-screen bg-navy-deep">
      <div className="mx-auto w-full max-w-[1400px] px-6 pt-8 md:px-14">
        <Header />
      </div>

      <header className="mx-auto w-full max-w-[1400px] px-6 pb-4 pt-20 md:px-14">
        <p className="eyebrow">Resource library</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(2.25rem,6vw,5rem)] text-parchment">
          Your journey to <span className="text-flag-red">America</span>
        </h1>
        <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Everything you need to know before departure, after arrival, and on the path to permanent
          residency and citizenship &mdash; free, always. Open any guide for step-by-step knowledge
          and a personal checklist.
        </p>
      </header>

      <section className="mx-auto w-full max-w-[1400px] px-6 py-16 md:px-14">
        <ResourceLibrary />
      </section>
    </main>
  );
}
