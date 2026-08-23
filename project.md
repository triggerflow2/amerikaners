# Amerikaners — Project Brief

Companion document to `design.md` (visual language). This file covers what
Amerikaners is, what the app must do, and the roadmap of what we are
building. Read both before starting any work on this codebase.

---

## 1. What Amerikaners is

**Amerikaners** ("Afrikaans for Americans") is a South African grassroots
organization founded by **Sam Busa** on 28 February 2025, immediately after
President Trump's **Executive Order 14204** (7 Feb 2025) addressed the
resettlement of Afrikaners described as victims of government-sponsored
racial discrimination in South Africa.

It evolved through three distinct stages:

1. **Advocacy** — Sam researched the vague Executive Order like a puzzle
   (Who qualifies? What does "Afrikaner" mean? What counts as persecution?)
   and published the answers. The community organized: 44,000+ signatures
   collected in one month for a memorandum delivered to the U.S. Mission on
   24 March 2025.
2. **Community/migration support** — an informal network helping prospective
   emigrants with transport, financial advice, selling property/cars,
   moving money out of South Africa.
3. **Government referral infrastructure** — the U.S. government designated
   Amerikaners as an official USRAP referral partner.

### Official standing

The U.S. Mission in South Africa identifies exactly two official referral
partners for the program:

- RSC Africa (Church World Service)
- **Amerikaners**

As a designated Department of State referral partner, Amerikaners:

- gathers information from potential applicants;
- assesses whether cases appear eligible for referral;
- refers cases to the Department of State for access to USRAP.

### Critical boundaries (must be reflected everywhere in the app)

- Amerikaners does **NOT** decide or adjudicate refugee status — that
  authority rests with USCIS/DHS.
- After a case is handed over, Amerikaners **cannot track** the application.
- **RSC Africa is the only partner authorized to arrange/book refugee
  travel** from South Africa to the U.S.
- The service is **free**: "Access to the USRAP is free" and "Amerikaners
  does not charge applicants for services." It is not a paid immigration
  service, and we make no claim of U.S. government funding without
  documentary evidence.

### The referral pipeline

```
Applicant
  ↓
Intake questionnaire / referral request (via Amerikaners)
  ↓
Amerikaners review → possible follow-up contact → unique ID / verification
  ↓
Referral handed to U.S. authorities / RSC Africa   ← Amerikaners' role ends
  ↓
RSC Africa processing (interviews, documents, background checks,
scheduling, medicals, travel)
  ↓
USCIS/DHS eligibility adjudication (final authority)
  ↓
Approval or denial → resettlement/travel
```

### Eligibility (as currently worded)

An applicant generally must have:

- South African nationality;
- Afrikaner ethnicity **or** membership of a racial minority in South Africa;
- a personal experience of persecution, or well-founded fear of future
  persecution;
- be generally 18+, or referred together with a parent/guardian;
- residence in South Africa for this initiative.

Note: the population is deliberately broader than "Afrikaner farmers" —
farming is not required, and English-speaking white South Africans may
qualify. The claim must still be tied to the legal refugee concept of
persecution; "I'm white and want to immigrate" is not sufficient.

### Refugee ≠ asylum

The program runs through **USRAP — overseas refugee resettlement**, not
asylum. Refugees are processed _outside_ the U.S.; asylum applies to people
already present in/at the U.S. border. The app's copy must never conflate
the two.

### Legal status

The program remains active: the May 2026 Federal Register determination
confirms that, for FY2026, Afrikaners from South Africa processed
consistently with Executive Order 14204 may be considered refugees for
admission from within their country of nationality.

---

## 2. What we are building

A modern, striking web application for Amerikaners — an informational and
process-guidance portal covering the entire resettlement journey. The
design language is defined in `design.md` (editorial-patriotic, stars/
stripes/rails, cut-corner panels, brass rules). Nothing template-like.

### Current state (done)

- **Home page only** (`src/routes/index.tsx`): Hero, Ticker rail,
  Partner band (USRAP statement + fraud warning), Official notices,
  Latest news, Connect (8 social channels), Footer.
- Design system fully tokenized in `src/styles.css`.
- Stack: TanStack Start + React + TypeScript + Tailwind v4 +
  Framer Motion. Supabase connected via opencode MCP
  (project `usxyhispzjxzxcaqgvtv`).

### Content architecture (target)

The site mirrors Amerikaners' real information ecosystem — a migration/
resettlement portal structured around three phases:

**Phase A — Before departure**

- Eligibility criteria & self-assessment
- The refugee process explained end-to-end (see pipeline above)
- Family structuring
- Documentation requirements
- Application / referral walkthrough (incl. the official USRAP Intake
  Questionnaire flow)
- Interviews & security screening

**Phase B — First 90 days in America**

- Case-worker assistance, settling into accommodation, schools
- Social Security (SSN), employment/EAD
- Housing, credit history
- Healthcare & refugee benefits

**Phase C — Longer term**

- Refugee status → green card → citizenship/naturalization
- Timelines for each stage
- Family members remaining in South Africa

Plus evergreen layers:

- **Official notices feed** (government/embassy sources, dated, no
  interpretation) — extend the home page pattern into a full listing.
- **News/stories** section.
- **Community services layer** — the informal help network (transport,
  financial guidance, asset sales, moving money) as structured listings.
- **Fraud awareness** — persistent anti-scam messaging: access is free,
  only RSC Africa books travel, report-fraud channel always visible.

### Product principles

1. **Trust through precision.** Every process page must state clearly what
   Amerikaners does and does not do. Never imply Amerikaners grants status,
   tracks applications post-handover, or arranges travel.
2. **Free, always.** The no-fees/no-favours message is core identity
   content, repeated at key decision points (forms, contact, process pages).
3. **Primary sources.** Notices link straight to governments/missions with
   source + date. No editorializing of legal content.
4. **Clarity over advocacy.** The audience needs answers to concrete
   questions (eligibility, documents, timelines); write like Sam's original
   research — plain-language explanations of legal concepts.
5. **Design consistency.** Follow `design.md` without exception.

---

## 3. Technical notes

- Stack: TanStack Start (SSR), React 19, TypeScript, Tailwind CSS v4
  (oklch tokens), Framer Motion (respects `prefers-reduced-motion`),
  Supabase (backend).
- Routes under `src/routes/`; section components under
  `src/components/home/` today — restructure into feature folders as new
  sections land.
- Fonts loaded once in `src/routes/__root.tsx` head.
- Route-level `head()` metadata per page; semantic HTML; single H1 per page.
- Content data currently lives in `src/components/home/content.ts` — move
  to CMS/Supabase-backed sources as the content grows beyond static copy.
