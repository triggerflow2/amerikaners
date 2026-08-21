# Amerikaners — Home Page

A single, design-led home page: an editorial-patriotic landing experience for South Africa's resettlement resource. Bold American iconography (stars, stripes, seals, ticker rails) rendered as a modern, high-contrast interface — nothing template-like.

## Visual direction

- **Palette (custom tokens):** deep midnight navy base (`#0A1128`-family), off-white parchment, a single saturated flag red accent, and a warm brass/gold for rules and small type. Stripes appear as structural layout devices — thin geometric rails, edge bands, diagonal masks — not decorative bunting.
- **Typography:** a condensed high-impact display face for headlines (Anton / Bebas-register) paired with a clean neutral for body, plus an all-caps mono for eyebrows, dates and ticker text. Loaded via `<link>` in the root head.
- **Elements built from scratch:** star field motif (SVG stars scattered with parallax drift), a stripe-mask hero wordmark, a scrolling marquee ticker, hairline gold rules, ribbon-style seals for the "Official Referring Partner" callout, corner-cut cards instead of default rounded boxes.
- **Motion (Framer Motion):** staggered headline reveals with stripe wipes, scroll-linked parallax on the star field, an infinite ticker loop, and restrained hover lifts on cards. Motion is punctual, not applied to everything.

## Sections (home only)

1. **Hero** — full-bleed stripe/star composition, oversized "AMERIKANERS" wordmark with the Afrikaans translation line, headline "South Africa's Resource for Resettlement in America", one primary CTA.
2. **Ticker rail** — scrolling marquee of latest headlines/labels directly under the hero.
3. **Official partner band** — USRAP referring-partner statement with the free-of-charge / anti-scam warning as a prominent seal-marked panel and a "More information" link.
4. **Official notices** — asymmetric list of government/embassy notices with source + date in mono, gold hairline separators.
5. **Latest news** — a small set of story cards (image, headline, excerpt, date) in a broken, non-uniform grid rather than an even 3-up.
6. **Connect** — social channels (X, Facebook, YouTube, WhatsApp, Telegram, LinkedIn, Truth Social, Instagram) as star-badged tiles with their descriptive labels.
7. **Footer** — minimal: stripe band, wordmark, fraud-report line.

Copy is drawn from the reference site's content (partner statement, notice titles/sources/dates, recent story headlines, social channel labels). Only the home page is built; no additional routes.

## Technical notes

- TanStack Start + React + TypeScript; page implemented in `src/routes/index.tsx` (replacing the placeholder) with section components under `src/components/home/`.
- New semantic design tokens (colors, gradients, stripe/star gradients, shadows, radii) added to `src/styles.css` under `:root` + `@theme inline` in oklch. No hardcoded color utilities in components.
- `framer-motion` (motion for React) installed for animation; respects `prefers-reduced-motion`.
- Hero background art and news card imagery generated as assets under `src/assets/` and imported.
- Route-level `head()` on the home route with app-specific title, description, og/twitter metadata; single H1; semantic sections; alt text on all imagery. Favicon derived from the star/stripe mark.
