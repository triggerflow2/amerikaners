import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Header } from "@/components/site/Header";
import { Star } from "@/components/home/Star";

const title = "Refugee Program (USRAP) — Amerikaners";
const description =
  "Amerikaners is an official referring partner for the U.S. Refugee Admissions Program. Check your eligibility, understand the process, and apply via the official USRAP Intake Questionnaire.";

export const Route = createFileRoute("/refugee-program")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: RefugeeProgramPage,
});

const criteria = [
  {
    label: "Nationality",
    body: "You must be of South African nationality.",
  },
  {
    label: "Ethnicity",
    body: "You must be of Afrikaner ethnicity or be a member of a racial minority in South Africa.",
  },
  {
    label: "Persecution",
    body: "You must be able to articulate a past personal experience of persecution or fear of future persecution on account of race, religion, nationality, membership in a particular social group, or political opinion.",
  },
  {
    label: "Age",
    body: "You must be at least 18 years old, or are being referred with a parent, as defined by the Immigration and Nationality Act (8 U.S.C. 1101(b)(2)).",
  },
  {
    label: "Residence",
    body: "You must be living inside South Africa. This initiative does not anticipate any out-of-country processing of South African nationals.",
  },
];

function NoticePanel({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div className="cut-panel relative bg-card p-9" style={{ boxShadow: "var(--shadow-panel)" }}>
      <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
      <span className="flex items-center gap-3">
        <Star className="h-5 w-5 text-flag-red" />
        <span className="eyebrow text-flag-red">Important notice</span>
      </span>
      <h3 className="display mt-4 text-2xl text-parchment md:text-3xl">{heading}</h3>
      <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

function MonoLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex items-center gap-3 border-b border-brass pb-1 font-mono text-xs uppercase tracking-[0.24em] text-brass transition-colors hover:text-parchment"
    >
      {children} <span aria-hidden="true">&rarr;</span>
    </a>
  );
}

function RefugeeProgramPage() {
  return (
    <main className="min-h-screen bg-navy-deep">
      <div className="mx-auto w-full max-w-[1400px] px-6 pt-8 md:px-14">
        <Header />
      </div>

      <header className="mx-auto w-full max-w-[1400px] px-6 pb-4 pt-20 md:px-14">
        <p className="eyebrow">The official process</p>
        <h1 className="display mt-5 max-w-4xl text-[clamp(2.25rem,6vw,5rem)] text-parchment">
          Refugee <span className="text-flag-red">Program</span>
        </h1>
        <div className="brass-rule mt-8 max-w-xs" aria-hidden="true" />
        <p className="mt-8 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Amerikaners is an official referring partner for the U.S. Refugee Admissions Program
          (USRAP). Everything you need to understand the process starts on this page &mdash;
          organised properly, straight from the primary sources, free always.
        </p>
      </header>

      {/* Everything starts with these questions */}
      <section className="mx-auto w-full max-w-[1400px] px-6 pt-12 md:px-14">
        <div
          className="star-field cut-panel relative overflow-hidden bg-card p-9 md:p-14"
          style={{ boxShadow: "var(--shadow-panel)" }}
        >
          <div className="stripe-band absolute left-0 top-0 h-1.5 w-full" aria-hidden="true" />
          <p className="eyebrow">Where everything begins</p>
          <h2 className="display mt-4 max-w-3xl text-3xl leading-tight text-parchment md:text-5xl">
            Five questions decide whether this program applies to you
          </h2>
          <p className="mt-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            To be eligible for U.S. resettlement consideration through this initiative, individuals
            must meet <span className="text-parchment">all</span> of the following criteria:
          </p>

          <ol className="mt-10 max-w-3xl">
            {criteria.map((c, i) => (
              <li
                key={c.label}
                className="grid grid-cols-[3rem_1fr] gap-x-4 gap-y-1 border-t border-border py-6 md:grid-cols-[5rem_8rem_1fr] md:gap-x-8"
              >
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-brass-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="hidden font-mono text-[0.65rem] uppercase tracking-[0.18em] text-brass md:block">
                  {c.label}
                </span>
                <span className="text-sm leading-relaxed text-muted-foreground md:text-base">
                  {c.body}
                </span>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <a
              href="/dashboard/eligibility"
              className="cut-tl inline-flex items-center gap-4 bg-flag-red px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-parchment transition-transform duration-300 hover:-translate-y-0.5"
              style={{ boxShadow: "var(--shadow-glow-red)" }}
            >
              Check my eligibility
              <span aria-hidden="true">&rarr;</span>
            </a>
            <p className="max-w-xs font-mono text-[0.62rem] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground">
              A guided check against these five criteria. Requires a free account.
            </p>
          </div>
        </div>
      </section>

      {/* How to apply */}
      <section className="mx-auto w-full max-w-[1400px] px-6 py-24 md:px-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-[clamp(1.75rem,4vw,3.25rem)] text-parchment">
            How to <span className="text-flag-red">apply</span>
          </h2>
          <p className="eyebrow">USRAP Intake Questionnaire</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="border border-border p-9">
            <p className="text-xl leading-snug text-parchment">
              If you are interested in referral to the USRAP and have not yet received confirmation
              that your referral has been submitted, you must complete the official{" "}
              <span className="text-brass">USRAP Intake Questionnaire</span>.
            </p>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              The questionnaire is published by the U.S. Mission to South Africa and consolidates
              the information needed for USRAP processing. Completing it is free, and using a
              translator or preparer is not necessary &mdash; those services are provided by the
              USRAP itself.
            </p>
            <div className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              <MonoLink href="https://za.usembassy.gov/refugee-admissions-program-for-south-africans/">
                Official USRAP page
              </MonoLink>
              <MonoLink href="https://za.usembassy.gov/refugee-admissions-program-for-south-africans/">
                U.S. Mission to South Africa
              </MonoLink>
            </div>
          </div>

          <aside className="border-l-2 border-flag-red bg-navy p-9">
            <p className="eyebrow text-flag-red">Already referred?</p>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              If you have already received confirmation from a USRAP referral partner (either CWS or
              Amerikaners) that your referral was successfully submitted, or you are already in
              communication with RSC Africa regarding your case, your case is at a different stage.
            </p>
            <p className="mt-4 text-sm font-semibold uppercase tracking-[0.14em] text-parchment">
              Do not complete the USRAP Intake Questionnaire again.
            </p>
          </aside>
        </div>
      </section>

      {/* Partners & roles */}
      <section className="bg-navy px-6 py-24 md:px-14">
        <div className="mx-auto w-full max-w-[1400px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="display max-w-3xl text-[clamp(1.75rem,4vw,3.25rem)] text-parchment">
              The role of the <span className="text-flag-red">partners</span>
            </h2>
            <p className="max-w-xs font-mono text-[0.65rem] uppercase leading-relaxed tracking-[0.18em] text-muted-foreground">
              Admissions for Afrikaners under E.O. 14204 &mdash; &ldquo;Addressing Egregious Actions
              of the Republic of South Africa&rdquo;
            </p>
          </div>

          <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Consistent with President Trump&rsquo;s Executive Order, the Department of State is
            coordinating with the Department of Homeland Security to consider eligibility for U.S.
            refugee resettlement for people who are of Afrikaner ethnicity or a member of a racial
            minority in South Africa who are victims of unjust racial discrimination. Two designated
            Department of State referral partners perform functions supporting this effort. Neither
            RSC Africa/CWS nor Amerikaners has any connection to the South African government, and
            access to the USRAP &mdash; including completion of referral forms &mdash; is entirely
            free.
          </p>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="cut-tl bg-card p-9">
              <span className="flex items-center gap-3">
                <Star className="h-5 w-5 text-flag-red" />
                <span className="eyebrow">Amerikaners</span>
              </span>
              <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <li className="border-t border-border pt-3">
                  Serves as a designated Department of State referral partner
                </li>
                <li className="border-t border-border pt-3">
                  Gathers information from potential applicants to assess whether the case is
                  eligible for referral to the USRAP
                </li>
                <li className="border-t border-border pt-3">
                  Refers cases to the Department of State for USRAP access
                </li>
              </ul>
              <p className="mt-6 font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.14em] text-brass-dim">
                Note: Amerikaners is separate from and not affiliated with Amerikaner Friends, LLC.
              </p>
            </div>

            <div className="cut-tl bg-card p-9">
              <span className="flex items-center gap-3">
                <Star className="h-5 w-5 text-brass" />
                <span className="eyebrow">RSC Africa, operated by CWS</span>
              </span>
              <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <li className="border-t border-border pt-3">
                  Serves as a designated referral partner; gathers information, assesses eligibility
                  and refers cases to the Department of State
                </li>
                <li className="border-t border-border pt-3">
                  Conducts pre-screen interviews, gathering information and documentation to prepare
                  cases for the USCIS eligibility interview
                </li>
                <li className="border-t border-border pt-3">
                  Requests background checks and schedules USCIS interviews
                </li>
                <li className="border-t border-border pt-3">
                  Arranges medical exams and books travel to the United States
                </li>
              </ul>
              <div className="mt-6">
                <MonoLink href="https://www.rscafrica.org">RSC Africa website</MonoLink>
              </div>
            </div>
          </div>

          <div className="mt-10 max-w-4xl border-l-2 border-brass bg-navy-deep px-6 py-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Neither partner makes final determinations on refugee cases. Only the Department of
              Homeland Security&rsquo;s U.S. Citizenship and Immigration Services (DHS/USCIS) has
              the authority to adjudicate cases and decide whether an individual qualifies for
              admission to the United States as a refugee. Not everyone contacted by a referral
              partner will be referred &mdash; the authority to grant USRAP access rests with the
              U.S. government alone.
            </p>
          </div>
        </div>
      </section>

      {/* Notices */}
      <section className="mx-auto w-full max-w-[1400px] px-6 py-24 md:px-14">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="display text-[clamp(1.75rem,4vw,3.25rem)] text-parchment">
            Important <span className="text-flag-red">notices</span>
          </h2>
          <p className="eyebrow">Fraud · travel · pets</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <NoticePanel heading="Fraud & scams">
            <p>
              Access to the USRAP is free &mdash; including referral forms. Amerikaners and RSC
              Africa/CWS are the only official USRAP partners in South Africa, and no one can
              expedite your application for a fee. Using a translator or preparer is unnecessary,
              and documents do not need to be verified by anyone.
            </p>
            <p>
              Beware of individuals or organisations claiming to be USRAP partners or offering to
              speed up resettlement. Never pay fees or favours, and never share personal information
              or identity documents with anyone you do not trust.
            </p>
            <MonoLink href="https://www.wrapsnet.org">Report fraud to the USRAP</MonoLink>
          </NoticePanel>

          <NoticePanel heading="Travel arrangements">
            <p>
              The USRAP has only one official implementing partner for arranging and booking refugee
              travel from South Africa to the United States:{" "}
              <span className="text-parchment">RSC Africa, operated by Church World Service</span>.
              No other entity is authorised to arrange or book this travel.
            </p>
            <p>
              Travel arranged by anyone else is not supported by the USRAP and can endanger your
              ability to enter the United States under the program and receive reception and
              placement services on arrival. For questions about your specific travel after USCIS
              approval, contact RSC Africa directly.
            </p>
          </NoticePanel>

          <NoticePanel heading="Pets">
            <p>
              Neither the U.S. government nor its USRAP partners assist in or fund pet
              transportation under the program, and Embassy Pretoria is not working with any entity
              that does.
            </p>
            <p>
              Refugees wishing to bring pets should make independent arrangements after arriving in
              the United States &mdash; it is recommended to wait at least 90 days post-arrival,
              since initial housing may not allow pets and no domestic pet-moving assistance is
              provided.
            </p>
            <p>
              Beware of anyone claiming to coordinate with the U.S. government to move your pets or
              expedite your application.
            </p>
          </NoticePanel>
        </div>
      </section>

      {/* Useful information */}
      <section className="bg-navy px-6 py-24 md:px-14">
        <div className="mx-auto w-full max-w-[1400px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="display text-[clamp(1.75rem,4vw,3.25rem)] text-parchment">
              Useful <span className="text-flag-red">information</span>
            </h2>
            <p className="eyebrow">From the U.S. Mission to South Africa</p>
          </div>

          <ul className="mt-12 border-t border-border">
            {[
              "FAQ: Administrative Process",
              "FAQ: Eligibility",
              "FAQ: The First 90 Days for Refugees in the United States",
              "Information: Required and Recommended Documents",
              "Information: Structuring Your Family",
              "U.S. Mission to South Africa webpage on the USRAP",
            ].map((item, i) => (
              <li key={item} className="border-b border-border">
                <a
                  href="https://za.usembassy.gov/refugee-admissions-program-for-south-africans/"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group grid items-baseline gap-3 py-6 md:grid-cols-[4rem_1fr_2rem]"
                >
                  <span className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-brass-dim group-hover:text-brass">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-lg leading-snug text-parchment transition-colors group-hover:text-brass md:text-xl">
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-right text-brass opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  >
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}
