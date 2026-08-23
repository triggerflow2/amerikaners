# Amerikaners — Design System

This document is the single source of truth for the visual language of the
Amerikaners app. Every new page, component or section **must** follow these
principles. If something isn't covered here, derive it from an existing home
page section rather than inventing a new pattern.

> Editorial-patriotic landing design: bold American iconography (stars,
> stripes, seals, rails) rendered as a modern, high-contrast interface.
> Nothing template-like. No default rounded corners, no generic shadows,
> no decorative bunting — stripes are structural, not ornamental.

---

## 1. Typography

Three faces, loaded once via Google Fonts `<link>` in `src/routes/__root.tsx`.
Never load additional font families without updating this file first.

| Token          | Family        | Weights  | Used for                                         |
| -------------- | ------------- | -------- | ------------------------------------------------ |
| `font-display` | Anton         | 400 only | Headlines, wordmark, big numbers                 |
| `font-sans`    | Barlow        | 400–700  | Body copy, card text, paragraphs                 |
| `font-mono`    | IBM Plex Mono | 400–600  | Eyebrows, dates, ticker text, labels, small caps |

### Display style (`display` utility)

```tsx
<h2 className="display text-[clamp(2rem,5vw,4.25rem)] text-parchment">…</h2>
```

- Always uppercase, weight 400, tight line-height (`0.88`).
- Sizes use `clamp()` fluid scaling: hero `clamp(3rem,11vw,9.5rem)`,
  sections `clamp(2rem,5vw,4.25rem)`, tiles `text-2xl`.
- Accent words inside headlines are colored `flag-red` or `brass`
  (e.g. "Latest <span class="text-flag-red">news</span>").
- Hero wordmark lines can mix filled parchment and outlined red text
  (`WebkitTextStroke` with 35% parchment).

### Eyebrow style (`eyebrow` utility)

- Mono, `0.6875rem`, letter-spacing `0.28em`, uppercase, brass color.
- Used for kickers above headings ("Official standing", "Primary sources"),
  nav meta ("Est. 2025 · ZA → USA"), scroll hints, and dates/labels in mono
  variants (`0.65–0.7rem`, tracking `0.18–0.3em`) throughout cards, notices
  and the footer.

### Body

- Barlow, `text-sm`–`text-lg`, generous `leading-relaxed`,
  color `muted-foreground` on dark backgrounds; parchment for emphasis.

---

## 2. Color palette

All colors are defined in `src/styles.css` under `:root` in **oklch** format
and registered in `@theme inline`. **Never hardcode hex values in
components** — always use semantic tokens (`bg-navy-deep`, `text-flag-red`,
etc.).

### Brand tokens

| Token       | oklch value      | Approx look                    | Role                                                |
| ----------- | ---------------- | ------------------------------ | --------------------------------------------------- |
| `navy-deep` | `0.16 0.055 265` | Midnight navy (#0A1128-family) | Page background, darkest surface                    |
| `navy`      | `0.22 0.065 264` | Navy                           | Alternate section background, ticker band           |
| `parchment` | `0.955 0.012 90` | Warm off-white                 | Foreground text, light stripes, primary-on-red      |
| `flag-red`  | `0.53 0.215 27`  | Saturated flag red             | Primary accent: CTAs, stars, tags, headline accents |
| `brass`     | `0.78 0.115 82`  | Warm gold/brass                | Rules, eyebrows, links, golden stars, hover accents |
| `brass-dim` | `0.58 0.075 82`  | Dimmed brass                   | Secondary labels, quiet gold details                |

### Semantic mapping

- `--background` / `--foreground` = navy-deep / parchment (the app is
  permanently dark-themed; there is no light mode).
- `--primary` = flag-red, `--accent` = brass, `--ring` = brass.
- Cards/popovers sit on `oklch(0.25 0.06 264)` — one step lighter than the
  background.
- Borders are low-opacity parchment (`oklch(0.98 0.02 90 / 14%)`) — hairlines.

### Composite gradients (in `:root`)

- `--gradient-stripes`: vertical repeating red hairline stripes
  (3px red / 6px gap) — used by `stripe-rail`.
- `--gradient-hero-veil`: diagonal navy veil over imagery.
- `--gradient-brass-rule`: horizontal fade-in/out gold rule — used by
  `brass-rule`.

### Shadows

- `--shadow-panel`: large soft black drop for cut panels.
- `--shadow-glow-red`: 1px red ring + red bloom for the primary CTA.

---

## 3. Signature elements

These utilities live in `src/styles.css` and define the app's unique look.
Reuse them; do not re-implement with inline styles.

### Cut corners (scissor-cut panels) — replaces rounded cards

- `cut-panel` — both top-right and bottom-left corners clipped at 22px
  (diagonal "scissor" cut). Used for feature cards/asides
  (e.g. fraud-warning panel in PartnerBand).
- `cut-tl` — top-left corner clipped at 18px. Used for news story cards and
  the primary "Start Here" button.
- The base radius token is tiny (`--radius: 0.25rem`). Default shadcn
  rounding should be avoided on brand surfaces — prefer cut corners or
  square edges.

### Stripes (structural devices)

- `stripe-rail` — thin vertical rail of red hairline stripes. Appears on the
  left edge of the hero (`w-[10px]`, opacity 70%) and on the right edge of
  news card images (`w-[6px]`, opacity 80%). Short red stripes at container
  edges are a core motif.
- `stripe-band` — horizontal alternating red/parchment bands (13 flag
  stripes, `7.6923%` each). Used as the thick top border of the footer
  (`h-2`) and as a thin accent strip across the top of cut panels
  (`h-1.5`).

### Rules & dividers

- `brass-rule` — 1px horizontal gold gradient line that fades at both ends.
  Used under headlines, beside "Scroll", as decorative dividers.
- Section lists (Notices) separate items with plain hairline
  `border-t border-border`.

### Stars

- `Star` (`src/components/home/Star.tsx`) — single SVG five-point star,
  colored via `currentColor`.
- **Red stars**: logo mark, ticker separators (`h-3`), fraud-warning badge,
  tag markers.
- **Gold stars**: Connect channel tiles (`brass-dim`, turning `flag-red` on
  hover), floating star field decorations.
- `StarField` — absolutely-positioned drifting stars (parallax float +
  slow rotation via Framer Motion) over the hero.
- `star-field` utility — faint dotted-star background texture (radial
  gradients, ~1px dots on a 90px/140px grid) used as a subtle section
  background wash (PartnerBand) — this is the "faint golden dots"
  background effect.

### Noise

- `noise` utility adds a barely-visible dot-grain overlay (`::after`)
  on the hero. Apply sparingly to full-bleed image sections only.

---

## 4. Backgrounds & section rhythm

Sections alternate between three surfaces to create depth:

| Surface        | Where used                                                |
| -------------- | --------------------------------------------------------- |
| `bg-navy-deep` | Hero, PartnerBand (+ star-field dots), LatestNews, Footer |
| `bg-navy`      | Ticker band, Notices, Connect                             |
| `bg-card`      | Individual cards/tiles sitting on either                  |

Rules:

- Full-width sections use generous vertical padding: `py-24`, horizontal
  `px-6 md:px-14`.
- Content is constrained to `max-w-[1400px] mx-auto w-full`.
- Section headers pair a big display heading (left) with an eyebrow or mono
  caption (right), aligned to the baseline (`flex items-end justify-between`).
- Textured backgrounds (`star-field` dots, `noise`, `StarField`) sit
  absolutely behind content at reduced opacity (`opacity-60–70`) with
  `pointer-events-none aria-hidden`.

---

## 5. Buttons, links & interactive states

- Primary CTA: `cut-tl bg-flag-red` block, mono uppercase label
  (`tracking-[0.22em]`), parchment text, `--shadow-glow-red`, arrow glyph
  that nudges right on hover, lift `-translate-y-0.5`.
- Secondary button: square `bg-secondary` block, same mono treatment,
  hovers to `bg-flag-red` (see Report fraud).
- Text link: mono uppercase, brass, underline via `border-b border-brass pb-1`
  or plain, hover → parchment, usually with `→`.
- Hover lifts on cards: Framer Motion `whileHover={{ y: -6 }}`; images scale
  subtly (`group-hover:scale-[1.04]`, duration 700).
- Focus rings use brass (`--ring`).

---

## 6. Motion (Framer Motion)

Motion is punctual, not applied to everything. All timing uses the
signature easing `[0.16, 1, 0.3, 1]`.

- Staggered entrance reveals: `initial={{ opacity: 0, y: 28–40 }}` →
  visible, delays stepping by `0.04–0.09s` per item.
- Scroll-triggered: `whileInView` + `viewport={{ once: true, margin: "-60px" }}`
  (animate once).
- Infinite ticker: duplicated item list, `x: ["0%", "-50%"]`, linear,
  ~34s loop.
- Star drift: slow easeInOut loops (16–30s) with slight rotation.
- `prefers-reduced-motion: reduce` globally kills animations/transitions
  (enforced in `styles.css`).

---

## 7. Layout & grid patterns

- News grid: broken 12-column grid (`lg:grid-cols-12`), cards spanning
  `col-span-7 / col-span-5 / col-span-12` — deliberately non-uniform.
  Never use an even 3-up card row.
- Connect tiles: hairline-grid table (`gap-px border border-border bg-border`
  wrapper, cells `bg-navy-deep`) — creates 1px gold-ish seams between tiles.
- Notices: editorial list rows, numbered `01/02/…` in dimmed brass mono,
  grid `md:grid-cols-[7rem_1fr_11rem]`.
- Red tag chips: square-cornered `bg-flag-red px-2 py-1` mono micro-labels.

---

## 8. Imagery

- Photographic art direction: weathered flags, dramatic landscapes,
  government architecture — warm light, muted tones that sit under the
  navy veil (`--gradient-hero-veil`).
- Assets imported from `src/assets/`; always provide width/height and alt
  text; lazy-load below the fold.
- Images inside cards get a `stripe-rail` edge accent.

---

## 9. Do / Don't cheat sheet

**Do**

- Use semantic tokens from `@theme inline`; add new tokens in oklch.
- Use `cut-tl` / `cut-panel` instead of rounded corners on brand surfaces.
- Use mono uppercase micro-labels for metadata everywhere.
- Keep red as _the_ action/accent color; gold for rules, labels, stars.
- Alternate `navy-deep` / `navy` section backgrounds.
- Respect `prefers-reduced-motion` (already global).

**Don't**

- Don't hardcode hex/rgb colors or introduce new fonts per-component.
- Don't use default rounded cards, drop shadows from UI kits, or gradients
  outside the defined composite tokens.
- Don't apply motion to everything — entrances and hovers only.
- Don't center long body copy; the layout is left-aligned editorial.
- Don't add emoji or illustrative icons where a `Star` will do.
