# EduNova AI — Design System & Anti-Slop Constitution

> Persistent design contract synthesized from direct inspection of all 10 source repositories. Deep reference manuals live in:
> - `.design/skills-playbook.md` — Routing table & per-repo summary
> - `.design/motion-and-interaction.md` — `emil-design-eng`, animation frequency gate, CLS fixes, Uizze navigation laws
> - `.design/visual-and-svg-craft.md` — `taste-skill` SVG drawing + card radius math + 312-site norms, `hallmark` Playful genre, `impeccable` Operate mode, register mixing
> - `.design/copy-qa-and-anti-slop.md` — Gen-1/Gen-2 copy tells, 25 V/S/C anti-patterns, over-correction slop, operational bans, `break-ui` fixtures, Studio Test

## 1. Two Distinct Registers (Seam Rules)

Per `no-slop-design` §9, **never mix registers inside one viewport with no boundary**. Transition explicitly (route, modal, or drawer), carry shared brand type/colors across the seam, and drop scale/motion in the lower register without dropping craft:

| Register | Where | Dials (`taste-skill`) | Feel |
|---|---|---|---|
| **R3 — Playful Storybook** (`genre: playful`) | Class 1 student journey, chapter player, SVG scenes, activity games, drawing canvas, sticker album | `DESIGN_VARIANCE: 7` · `MOTION_INTENSITY: 5` · `VISUAL_DENSITY: 4` | Warm, tactile, illustrated, encouraging. `12px` cards, `8px` inputs, solid pills, soft offset shadows, ≥ 44px tap targets, multilingual clarity (`en` / `ml` / `hi` / `ar` RTL). No Comic-style fonts, no glass, no sticker-pills stamped on every element. |
| **R1 — Operational Workbench** (`mode: operate`) | Admin panel, Supervisor controls, Parent/Teacher Companion Guide, auth & diagnostics | `DESIGN_VARIANCE: 3` · `MOTION_INTENSITY: 2` · `VISUAL_DENSITY: 7` | Standard recognizable web nav & controls (the visual world lends only **type, palette, density, and one signature move**). Clean surfaces, `1px` borders, `6–10px` radius, `box-shadow: 0 2px 8px rgba(0,0,0,0.08)` max, zero glows, zero fake KPIs. |

## 2. Non-Negotiable Floor (Never Ship If Failed)

1. **Contrast & legibility:** WCAG AA minimum (`4.5:1` body, `3:1` large text/UI controls). Verify text placed over SVG scenes, photos, or tinted badges.
2. **Real states & worst-case fixtures (`break-ui`):** Every async view handles `default`, `loading`, `empty`, `error`, and `active` without layout jitter. Stress-test with long unbreakable strings (`overflow-wrap: anywhere`), Malayalam conjuncts, Devanagari matras (never clip diacritics with tight `line-height` + `overflow: hidden`), Arabic RTL (`dir="auto"` / `dir="rtl"`), and emoji/ZWJ names (never `.charAt(0)`).
3. **Reduced motion & touch safety:** Honor `@media (prefers-reduced-motion: reduce)` (disable transform motion, keep clean opacity/color cues) and wrap hover effects in `@media (hover: hover) and (pointer: fine)`.
4. **No invented facts or fake telemetry:** Never show fabricated percentages, placeholder names ("Jane Doe"), fake testimonials, or decorative KPI rows that do not drive a real decision.
5. **Single speech engine & open-access rules:** Keep speech strictly in `audioGuideService.ts` and preserve default open access (`unitLocksEnabled: false`, `stepLocksEnabled: false`).
6. **Non-destructive redesigns (`hallmark --before/--kept`):** Inventory existing links, buttons, form fields, and handlers before restyling; verify zero disappear afterward.

## 3. Color, Surface & SVG Craft

- **Current tokens (`src/index.css`):** Respect CSS variables (`--accent`, `--accent-hover`, `--accent-soft`, `--secondary`, `--amber`, `--success`) and all 5 theme classes (`.theme-ocean`, `.theme-forest`, `.theme-space`, `.theme-amber`, `.theme-minimal`).
- **Tinted neutrals (OKLCH):** Avoid `#000000` and pure `#888` grays; shift neutrals 5–10% toward the active hue at low chroma.
- **No slop signatures:** No purple/indigo mesh gradients, `gradient-text` (`background-clip: text`), neon outer glows, thick `side-tab` color stripes (≥ 2px `border-left`/`border-right`), frosted glass spam, or shadows `> 24px` blur.
- **No over-correction costumes:** Do not slap brutalist 2px black borders, terminal `[ ]`/`//` mono cosplay, or cream+terracotta defaults onto EduNova AI.
- **Classroom textures are intentional:** Preserve `.chalk-board`, `.grid-board`, `.white-board`, and `.ruled-board`.
- **SVG chapter scenes (`taste-skill/drawing.md`):** One sun/light direction per scene, **3 stroke weights** (`1.8` silhouette, `1.1` internal parts, `0.7` hatching/guides), **3 tones per material** (light/mid/dark), calm sky area behind text, contact shadows on standing objects, and `role="img"` + descriptive `aria-label`. Never mix drawn scenes with photos inside the same frame.

## 4. Typography & Copywriting Rules

- **Families:** `Plus Jakarta Sans` + `Noto Sans Malayalam` + `Noto Sans Devanagari` (`--font-sans`), `IBM Plex Mono` (`--font-mono`). No lazy single-font defaults; no Unicode emoji standing in for UI icons (emoji allowed *inside* friendly student sentences only).
- **Scale & rhythm:**
  - App UI: fixed predictable `rem` scale (no fluid `clamp()` inside dense tables/forms).
  - Headings: `text-wrap: balance`, line-height **`1.1–1.2`**.
  - Body: line-height **`1.5–1.7`**, max measure **`≤ 80ch`** (extra vertical clearance for Malayalam/Devanagari/stacked diacritics).
- **Numeric stability:** `tabular-nums` / `.font-mono-num` on all counters, quiz scores, streaks, timers, and progress percentages.
- **Microcopy:** Same verb end-to-end (button `"Save artwork"` → toast `"Artwork saved"`). Front-load action words, sentence case, ≤ 25 words per sentence, no `"Submit"`/`"OK"`/`"Click here"`, errors explain cause + fix without apologizing, no Gen-1/Gen-2 AI tells (`delve`, `tapestry`, `seamless`, em-dash spam, fake specifics, `"X. Y."` fragment spam).

## 5. Motion, Layout Stability & Navigation

- **Frequency gate (`emil-design-eng`):** Actions repeated 100+/day (search typing, rapid tab/keyboard switches) get **no animation**. Occasional surfaces (modals, drawers, toasts) animate smoothly. Rare moments (quiz trophy, sticker unlock) may delight.
- **Exact curves (never use `ease-in` for UI):**
  - Entrances / UI feedback: **`cubic-bezier(0.23, 1, 0.32, 1)`**
  - Drawers / sheets: **`cubic-bezier(0.32, 0.72, 0, 1)`**
- **Durations:** Press `100–160ms` (`scale(0.97)`) · tooltips/popovers `125–200ms` · dropdowns `150–250ms` · general transitions `< 300ms` · drawers/modals `200–500ms`.
- **Origin & interruptibility:** Enter from `scale(0.95) + opacity: 0` (never `scale(0)`), anchored to trigger (`transform-origin`). Use interruptible CSS transitions (and `@starting-style` + `translateY(%)`) instead of rigid keyframes on dynamic toasts/drawers. Animate `transform` + `opacity` only.
- **Zero layout shift (CLS):** Size image/avatar/canvas wrappers with explicit `aspect-ratio` or `width`/`height` before load; match skeletons to final geometry.
- **Navigation laws (`uizze`):** Push goes deeper; replace moves on after one-way doors (sign-in/finish). Tabs are peers. Never flash Login before Home while resolving auth state.

## 6. Card Geometry & Component Craft

- **Two levels, never three:** `card > panel (picture/scene) > fragment`. Never card-inside-card-inside-card.
- **Concentric radius math:** `inner_radius = outer_radius - margin` (e.g., `20px - 8px = 12px`, never `< 6px`).
- **Action clarity:** Never place two equally loud filled primary buttons side by side; pair one primary CTA with one quiet secondary/ghost action.
- **Inputs & focus:** Visible label *above* input; clear `:focus-visible` ring (`outline: 2px solid var(--ring)`).

## 7. Audit, Grading & Studio Test

- **Severity (`impeccable`):** `P0` Blocking · `P1` Major (WCAG AA) · `P2` Minor · `P3` Polish.
- **Verdict (`no-slop-ui`):** `PASS` · `REVISE` (1 hard ban or 2+ checklist fails → smallest useful fix) · `ESCALATE` (conflicts with data/auth/a11y/curriculum).
- **Studio Test (5 questions):** Studio-proud? Recognizable without logo? One memorable thing? Boldness spent in one place? One thing removed?
- **Rule:** *Refine or redesign, never split the difference.*

## 8. Backlog (Apply Only When Requested)

- Wrap hover lifts/transforms in `@media (hover: hover) and (pointer: fine)` across `src/index.css` and Class 1 components.
- Add `-webkit-font-smoothing: antialiased` on `html` in `src/index.css`.
- Audit Class 1 chapter SVG scenes against `taste-skill/drawing.md` (3 stroke weights, 3 tones, contact shadow, `role="img"` + `aria-label`).
- Audit Admin & Parent views against `no-slop-ui` + `break-ui` (`overflow-wrap: anywhere`, Arabic RTL, Malayalam/Devanagari clipping, empty/error states, zero nested borders).
- Evaluate default `--accent: #635BFF` vs. a distinctive SCERT-rooted default while keeping all 5 user themes intact.
