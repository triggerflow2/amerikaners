import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { ResourceLibrary, type StageGroup } from "@/components/resources/ResourceLibrary";

const title = "Work & Finance — Amerikaners";
const description =
  "Practical guides to working, earning and living in America: personal finance, employment, starting a business, vehicles and homes.";

export const Route = createFileRoute("/work-finance")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: WorkFinancePage,
});

const groups: StageGroup[] = [
  {
    id: "wf_personal_finance",
    label: "Personal Finance",
    blurb: "Money in America — banking, credit, taxes and the cost of staying connected.",
  },
  {
    id: "wf_employment",
    label: "Employment",
    blurb: "Finding work, getting hired and knowing your rights on the job.",
  },
  {
    id: "wf_business",
    label: "Business",
    blurb: "Starting and running your own business the American way.",
  },
  {
    id: "wf_vehicles",
    label: "Vehicles",
    blurb: "Licenses, buying, insuring and living with cars in a country built around them.",
  },
  {
    id: "wf_homes",
    label: "Homes",
    blurb: "Renting, buying and everything that comes with four walls and a roof.",
  },
];

function WorkFinancePage() {
  return (
    <main className="min-h-screen bg-navy-deep">
      <div className="mx-auto w-full max-w-[1400px] px-6 pt-8 md:px-14">
        <Header />
      </div>

      <header className="mx-auto w-full max-w-[1400px] px-6 pb-4 pt-20 md:px-14">
        <p className="eyebrow">Earning &amp; building</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(2.25rem,6vw,5rem)] text-parchment">
          Work &amp; <span className="text-flag-red">Finance</span>
        </h1>
        <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
          The practical engine of your new life — how Americans earn, bank, borrow, buy and build.
          From your first paycheck to your own business. Free, always.
        </p>
      </header>

      <section className="mx-auto w-full max-w-[1400px] px-6 py-16 md:px-14">
        <ResourceLibrary groups={groups} />
      </section>
    </main>
  );
}
