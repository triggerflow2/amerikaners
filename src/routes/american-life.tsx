import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { ResourceLibrary, type StageGroup } from "@/components/resources/ResourceLibrary";

const title = "American Life — Amerikaners";
const description =
  "Practical guides to everyday life in the United States: rights and laws, regions, education, healthcare, social services and even your pets.";

export const Route = createFileRoute("/american-life")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AmericanLifePage,
});

const groups: StageGroup[] = [
  {
    id: "al_about",
    label: "About",
    blurb: "How America works — rights, laws, systems, culture and daily practicalities.",
  },
  {
    id: "al_regional",
    label: "Regional Considerations",
    blurb: "The United States is fifty very different states. Understand the lay of the land.",
  },
  {
    id: "al_education",
    label: "Education",
    blurb: "From a child's first day at school to higher education and academic support.",
  },
  {
    id: "al_healthcare",
    label: "Healthcare",
    blurb: "How the American healthcare system works and how to navigate it with confidence.",
  },
  {
    id: "al_social_services",
    label: "Social Services",
    blurb: "The support programs available to arriving refugees and how to access them.",
  },
  {
    id: "al_pets",
    label: "Pets",
    blurb: "Because they are family too — bringing and building a life with your animals.",
  },
];

function AmericanLifePage() {
  return (
    <main className="min-h-screen bg-navy-deep">
      <div className="mx-auto w-full max-w-[1400px] px-6 pt-8 md:px-14">
        <Header />
      </div>

      <header className="mx-auto w-full max-w-[1400px] px-6 pb-4 pt-20 md:px-14">
        <p className="eyebrow">Living in America</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(2.25rem,6vw,5rem)] text-parchment">
          American <span className="text-flag-red">Life</span>
        </h1>
        <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Everything about daily life in your new country — how the systems work, what your rights
          are, where to find help, and the thousand small things nobody thinks to tell you. Free,
          always.
        </p>
      </header>

      <section className="mx-auto w-full max-w-[1400px] px-6 py-16 md:px-14">
        <ResourceLibrary groups={groups} />
      </section>
    </main>
  );
}
