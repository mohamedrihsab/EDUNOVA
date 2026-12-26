# Design & Anti-Slop Skills Playbook (Persistent Repo Memory)

Synthesized from deep research into 10 public repositories/playbooks. Use this file as the working reference before creating, redesigning, simplifying, or auditing UI.

---

## Quick Routing Table

| Task | Playbook to Apply | Key Output |
|---|---|---|
| Starting a brand-new screen or feature | `design-anti-slop` (4 questions) + `no-slop-design` (Phase 0–3) + `ui-ux-pro-max-skill` | Brief, register, palette/type tokens, focal point, state list |
| Choosing aesthetic direction / avoiding sameness | `anthropics/frontend-design` + `taste-skill` (3 dials) + `hallmark` (material themes) | Distinct visual point of view, 4pt/8pt grid, purposeful surface |
| Building/polishing admin, parent, or data UI | `no-slop-ui` + `impeccable` | Clean tables/forms, real states, `PASS` / `REVISE` / `ESCALATE` |
| Adding transitions, drawers, toasts, buttons | `emil-design-eng` | Exact bezier curves, `<300ms` durations, `scale(0.97)` press, reduced-motion |
| Restyling an existing screen safely | `ui-taste` + `hallmark` (`--before`/`--kept`) + `taste-skill` redesign | Audit-first punch list, smallest useful fix, zero lost actions |
| Auditing finished code | `impeccable detect` rules + `hallmark sloplint` + `design-anti-slop` V/S/C | P0–P3 findings ranked by real user impact |

---

## 1. `Leonxlnx/taste-skill`
- **Source:** `https://github.com/Leonxlnx/taste-skill` (`design-taste-frontend`, plus classic modules: `taste-copywriting`, `redesign-existing-projects`, `minimalist-ui`, `high-end-visual-design`, soft/brutalist/Stitch).
- **3 Dials (1–10):**
  - `DESIGN_VARIANCE`: Structural & typographic boldness vs. conventional layouts.
  - `MOTION_INTENSITY`:
    - `1–3`: Static (`:hover` / `:active` only).
    - `4–7`: Fluid CSS (`transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1)`, staggered load-ins, `transform` + `opacity` only).
    - `8–10`: Advanced choreography (scroll reveals / Framer Motion; never `window.addEventListener('scroll')`).
  - `VISUAL_DENSITY`:
    - `1–3`: Art gallery (high whitespace).
    - `4–7`: Daily app (balanced).
    - `8–10`: Cockpit (tight padding, crisp `1px` borders instead of boxed cards).
- **Hard Rules:**
  - `font-mono` for numerical displays.
  - No pure `#000000`; use rich dark zinc/off-black.
  - No purple-to-cyan gradients, neon outer glows, warm-beige consumer clichés, Inter-only stacks.
  - No 3 identical feature cards, nested card-in-card-in-card, floating badge/pill spam, generic centered hero + side-by-side CTAs.
  - **Em-dash ban** in UI copy; plain direct human language; no placeholder names ("Jane Doe"); no sloppy hand-rolled filler SVGs.
  - Non-destructive redesigns: fix the biggest structural/visual flaw first, then verify rendered output across desktop and mobile viewports.

## 2. `pbakaus/impeccable`
- **Source:** `https://github.com/pbakaus/impeccable` (`impeccable.style`).
- **Modes:** `Persuade`, `Experience`, `Operate`, `Read`.
- **24 Commands:**
  - Steer: `bolder`, `quieter`, `distill`, `colorize`, `typeset`, `layout`, `animate`, `delight`, `overdrive`.
  - Review: `critique` (heuristic UX score), `audit` (a11y/perf/responsive ranked **P0–P3**).
  - Plan/Finish: `init`, `shape`, `document` (`DESIGN.md`), `polish`, `harden`, `clarify`, `adapt`, `optimize`, `onboard`.
- **Named Deterministic Detector Rules (`npx impeccable detect`):**
  - `side-tab`: `border-left` / `border-right` colored accent bars ≥ 2px on cards/alerts.
  - `purple-gradient`: violet/purple-to-blue gradient backgrounds.
  - `gradient-text`: `background-clip: text` gradient fills.
  - `bounce-easing`: elastic/bouncy `cubic-bezier` curves.
  - `dark-glow`: glowing colored halos on dark backgrounds.
  - `pure-black`: harsh `#000000` surfaces.
  - Plus nested cards, cramped padding, skipped headings, low contrast, status-chip soup.
- **Typography (`typeset`):**
  - Fluid `clamp(min, preferred, max)` for marketing/display headings; fixed predictable `rem` scale for dense app UIs.
  - Headings line-height `1.1–1.2`; body line-height `1.5–1.7` (increase slightly for light-on-dark).
  - Open tracking on uppercase/small-caps labels; tight/default tracking on large display text.
  - `font-variant-numeric: tabular-nums` for aligned tables/counters.
- **Color (`colorize`):**
  - Never pure grays (`#888`) or pure black/white. Use OKLCH **tinted neutrals (5–10% hue push)** tied to brand/paper hue with controlled chroma.

## 3. `Nutlope/hallmark`
- **Source:** `https://github.com/Nutlope/hallmark` (`usehallmark.com`).
- **Core Scripts:** `theme.mjs` (~50 material themes: *Atelier, Furrow, Cobalt, Studio, Ribbon, Dose, Coral, Bloom*, etc.), `sloplint.mjs` (`--render`, `--before`, `--kept`), `install-hook.mjs` (advisory `PostToolUse` hook).
- **4 Verbs:** `Build` (greenfield), `audit` (read-only punch list), `redesign` (preserve wiring), `study` (extract design DNA from URL/image).
- **2 Gate Tiers:**
  - **The Floor** (non-waivable): contrast, focus states, reduced motion, zero invented stats/facts, functional mobile layout.
  - **Reflex Gates** (AI defaults): override *only with a recorded reason*.
- **`sloplint` Checks:**
  - Stacked tracked-capital eyebrows over every heading.
  - Single colored word inside headlines.
  - Low-contrast text on photos.
  - Two filled primary buttons side by side.
  - Duplicate card grids.
  - `--before` snapshots links/fields/handlers/headings; `--kept` fails if redesign drops any.
- **Fresh-context review:** Audit the rendered result with fresh eyes after automated checks clear.

## 4. `emilkowalski/skills` (`emil-design-eng`)
- **Source:** `https://github.com/emilkowalski/skills`.
- **Frequency Rule:** Actions triggered 100+ times/day (command palettes, keyboard shortcuts, rapid tab toggles) should **not** animate open/close; occasional surfaces (modals, drawers, toasts) should animate smoothly.
- **Exact Curves & Durations:**
  - UI enter/exit: **`cubic-bezier(0.23, 1, 0.32, 1)`** (strong ease-out).
  - Drawers/sheets: **`cubic-bezier(0.32, 0.72, 0, 1)`** (iOS-like glide).
  - **Never use `ease-in`** for UI interactions (delays perceived response).
  - Micro-interactions: **`140–220ms`**; **`300ms` ceiling** for element transitions.
- **Physics & Polish:**
  - Press feedback: **`scale(0.97)`**.
  - Entrances: **`scale(0.95) + opacity: 0`** (never `scale(0)` or flat fade alone), **origin-aware** (`transform-origin` anchored to trigger).
  - Toasts: interruptible CSS transitions (not rigid keyframes) so new toasts glide smoothly past active ones.
  - Performance: animate `transform` and `opacity` only; deliberate `will-change`.
  - Hover safety: wrap hover effects in **`@media (hover: hover) and (pointer: fine)`**.
  - Micro-polish: soft layered translucent shadows instead of harsh solid borders, `-webkit-font-smoothing: antialiased`, `font-variant-numeric: tabular-nums`.
  - Accessibility: mandatory `prefers-reduced-motion` fallback (drop spatial movement, keep color/opacity cues).

## 5. `nextlevelbuilder/ui-ux-pro-max-skill`
- **Source:** `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill`.
- **Architecture:** Local stdlib Python **BM25** search (`search.py`, `core.py`, `design_system.py`) querying structured CSVs before writing code.
- **Datasets:** ~80 UI styles (`styles.csv`), ~192+ product palettes & reasoning rules (`colors.csv`, `products.csv`), ~74 font pairings (`typography.csv`, `google-fonts.csv`), ~119+ UX/a11y rules (`ux-guidelines.csv`), `landing.csv`, `motion.csv`, and ~22 stack CSVs (React, Next.js, Vue, Nuxt, Svelte, Tailwind, shadcn/ui, SwiftUI, Flutter, React Native, Compose, etc.).
- **Core Habit:** Synthesize a full blueprint (pattern + style + palette + font pairing + effects + anti-patterns) *before* coding.

## 6. `anthropics/skills` (`frontend-design`)
- **Source:** `https://github.com/anthropics/skills`.
- **Typography:** Drives personality; 1 family or 2 clearly distinct faces (never lazy Inter/Roboto/Arial/Space Grotesk defaults). Body measure **`< 80 chars`**. No single-word colored headline accents or redundant stacked eyebrows.
- **Color:** Commit to cohesive CSS-variable palette; avoid both "neon on near-black" AND "pastel cream + terracotta/clay" AI defaults.
- **Motion:** Few high-impact choreographed moments (staggered entry, scroll reveal) over animating every widget; honor `reduced-motion`.
- **Spatial Composition:** Asymmetry, z-depth overlap, scale jumps, full-bleed moments, strict **4pt/8pt grid**, atmospheric backgrounds (grain/noise, subtle geometric texture, layered transparency).

## 7. `LeoStehlik/no-slop-ui`
- **Source:** `https://github.com/LeoStehlik/no-slop-ui`.
- **Philosophy:** Operational UIs modeled on Linear, Stripe, and GitHub (not marketing pages).
- **Hard Visual Bans:** Glassmorphism/frosted panels, decorative gradients/gradient text/glows, oversized rounded shells in utility dashboards, **"KPI slop"** (big-number filler rows), vague buzzwords (*seamless*, *supercharge*, *command center*), single-hue dark purple/blue palettes, bouncy/spring page-load or hover animations (restrict hovers to color/border/subtle shadow in **100–200ms**).
- **Resilience Checklist:** Long-string stress tests on tables/rows/forms, stable sidebars, visible input labels, real `default`/`loading`/`empty`/`error`/`active` states without layout jitter, non-pill default buttons.
- **Verdicts:**
  - `PASS` — meets all rules, zero hard ban violations.
  - `REVISE` — 1 hard ban violation OR 2+ failed checklist items (smallest useful fix).
  - `ESCALATE` — fix conflicts with data correctness, security, accessibility, or product requirements.

## 8. `prathameshagrawal/design-anti-slop`
- **Source:** `https://github.com/prathameshagrawal/design-anti-slop`.
- **Thesis:** AI slop is a **statistical sampling problem**, not just an aesthetic one. Banning single tokens ("no purple", "no Inter") only shifts the peak. Fix by forcing upstream specificity.
- **Mode A (Pre-generation) — 4 Questions Before Coding:**
  1. Who specifically is the **audience**?
  2. What is the sharp **differentiator / point of view**?
  3. What **emotion / tone** should it evoke?
  4. What is the primary **action / core functional state**?
- **Mode B (Post-generation):** 3-layer impact-ranked audit.
- **25 Named Anti-Patterns:**
  - **Visual (`V1–V9`):** Purple/indigo mesh gradients, flat type hierarchy, gradient headline fills, uniform `rounded-2xl`, unrestyled icon stamps, ubiquitous drop shadows, decorative blobs, glassmorphic cards, 3D clay illustrations.
  - **Structural (`S1–S9`):** Canonical SaaS hero, 3-box feature grid, logo soup, fake testimonial carousel, bento grid, uniform-everything page, generic dashboard sidebar, 4-KPI-card row, decorative charts.
  - **Conceptual (`C1–C7`):** Aspirational-empty headlines, verb slop, generic sections, abstract demo visuals, lack of POV, fake specificity, missing functional states.

## 9. `agshinrajabov/no-slop-design`
- **Source:** `https://github.com/agshinrajabov/no-slop-design`.
- **Rule of Intent:** Every decision must answer *"chosen deliberately, or defaulted?"* Unjustified defaults = slop.
- **8-Phase Pipeline (`.design/` artifacts):**
  0. Intake & Brief (`design-brief.md` — market/language, existing system, register, interaction depth).
  1. Research (job stories, competitor first-screens, review mining → mapped to explicit decisions).
  2. Direction & Moodboard (annotated references, remix thesis, primary + alternative direction).
  3. Design Tokens (no hardcoded magic numbers or default slate/indigo).
  4. Composition (single focal point per viewport, strict hierarchy, no 3-icon card grids).
  5. Build (component architecture).
  6. Full State Matrix (default, loading, error, empty).
  7. Review & Hand-off (multi-axis rubric: idea / execution / utility, honest scoring, regression baseline).
- **Hard Rules:** No frosted glass panes, no text gradients, no glowing cards, **no over-blurred shadows (`>24px`)**, action-oriented **`verb + object`** button copy.

## 10. `uizze.sh/ui-taste`
- **Source:** `https://www.skills.sh/site/uizze.sh/ui-taste` (`uizze.sh`, plus `ios-design`).
- **Task-Routed Playbooks:** `create`, `redesign`, `critique`, `audit` (read-only first), `implement`, `simplify` (+ native iOS HIG: safe areas, Dynamic Type, native nav).
- **Execution Loop:** Read the room first (respect existing stack/Tailwind/component architecture) → audit-first before modifying → granular, reviewable tweaks to hierarchy/spacing/states → render-and-compare across desktop and mobile viewports.

---

## Consolidated Pre-Ship Checklist
- [ ] Register chosen (`Playful Storybook` vs `Operational Workbench`) and intent justified.
- [ ] Contrast WCAG AA checked (especially over images, tinted badges, and dark mode).
- [ ] All states implemented: `default`, `loading`, `empty`, `error`, `active` — long-string & RTL tested.
- [ ] No purple/indigo slop gradients, `gradient-text`, neon outer glows, `side-tab` bars, glass spam, or shadows `>24px` blur.
- [ ] No nested card-in-card soup, reflex 3-card grids, filler KPI rows, or dual filled primary buttons.
- [ ] Typography: balanced headings (`1.1–1.2` LH), readable body (`1.5–1.7` LH, `≤80ch`), `tabular-nums` on numbers, `verb + object` buttons, minimal em-dashes.
- [ ] Motion: no `ease-in`; `cubic-bezier(0.23,1,0.32,1)` / `(0.32,0.72,0,1)`; `≤300ms`; `scale(0.97)` press; `scale(0.95)` origin-aware enter; `@media (hover: hover) and (pointer: fine)`; `prefers-reduced-motion`.
- [ ] Non-destructive redesign check: zero lost links, form fields, handlers, or curriculum hooks.
- [ ] Terminal verdict recorded: `PASS` / `REVISE` / `ESCALATE`.
