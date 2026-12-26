# Visual, SVG Drawing, Card Geometry & Register Craft

> Extracted directly from `Leonxlnx/taste-skill` (`references/drawing.md`, `references/cards.md`, `references/craft-checklist.json`, `library/norms.json`), `Nutlope/hallmark` (`references/genres/playful.md`, `references/gates.md`), `pbakaus/impeccable` (`reference/craft-floor.md`, `reference/mode-operate.md`), and `agshinrajabov/no-slop-design` (`references/expression-register.md`).

---

## 1. SVG & Illustration Drawing System (`taste-skill/drawing.md`)

Read before authoring any drawn picture larger than an icon:

1. **Draw only what the subject is** — real places, objects, animals, scenes from the chapter. No abstract blobs or vague geometric stand-ins for an idea.
2. **Big, or not at all.** Scenes fill their frame generously; avoid tiny lonely spot illustrations trapped in white boxes.
3. **One hand per screen:**
   - One consistent light source (`--sun`, upper-left unless the story says otherwise).
   - **Three stroke weights by role:** **`1.8`** silhouette, **`1.1`** internal parts, **`0.7`** hatching/guides.
   - **Three tones per material** (light, mid, dark) — never a single flat fill.
   - Every color pulled from the active palette, with the accent reserved for the focal subject.
4. **Depth by overlap, value, and one light:**
   - Far planes sit close to the sky tone; near planes use full tone.
   - One flat shade step per volume (no muddy double gradients).
   - Every standing object casts a contact/ground shadow away from `--sun`.
5. **Named & accessible:** Every meaningful `<svg>` carries `role="img"` and a descriptive `aria-label`.
6. **Never mix drawn scenes beside photographs** in the same frame (mark patterns may accompany photos; drawn scenes/objects should not).
7. **Keep the sky calm** whenever a headline overlays the top edge (max 2 lines in ink color).

### 14-Point Visual Craft Checklist (`craft-checklist.json`)
`light` (single light + contact shadow) · `tones` (3 tones per main shape) · `material` (matte/gloss/paper/fabric cues) · `scales` (silhouette + parts + tiny marks) · `size` (fills frame purposefully) · `density` (balanced working view) · `focal` (one eye-landing subject) · `edges` (nested radii, consistent `1px` low-alpha lines) · `alignment` (shared grid & baselines) · `type` (≤ 3 sizes inside visual) · `sharp` (2× crisp crop) · `contrast` (separates cleanly from ground) · `consistency` (same stroke/radius/palette/light across set) · `compare` (spot what looks cheaper vs reference and fix first).

---

## 2. Card Geometry & Nesting Math (`taste-skill/cards.md`)

- **Two levels, never three:** `card > panel (lit picture) > fragment`. Never `card > patterned panel > white UI card`. Never a card inside a card just to hold text. Never glass inside a card.
- **Concentric radius math:**
  ```
  inner_radius = outer_radius - padding_margin
  ```
  Example: `20px` card radius with `8px` inset margin → **`12px` inner panel radius** (never `< 6px`).
- **Panel variants:**
  - Default: aligns to text column edges, runs off bottom edge, top radius `12px`, lower `60–65%` of card.
  - Inset: even `8px` margin, uniform row ratio (`4:3` or `16:10`), `1px` inner edge (`::after`) over ground.
  - Flush: runs edge-to-edge on sides/bottom.
  - Device: status row directly on card surface (NOT wrapped in its own filled frame).

---

## 3. Empirical Web Norms (`taste-skill/library/norms.json` — 312 Studied Sites at `1440×900`)

| Kind | `h1Px` med (p25–p75) | `h2Px` med | `heroWords` med | `wordsPerScreen` med | `spaceBetweenSectionsPx` med | `motionMovesPerSite` med |
|---|---|---|---|---|---|---|
| `software` (54) | — | — | — | — | — | `4` |
| `tech` (25) | `80` (60–114) | `48` | `14` | `38` | `140` | `7` |
| `product` (49) | `72` (48–120) | `54` | `17` | `33` | `102` | `6` |
| `editorial` (25) | `108` (66–124) | `63` | `12` | `24` | `131` | `7` |
| `studio` (108) | `94` (56–165) | `72` | `16` | `29` | `171` | `6` |
| **`all` (312)** | **`76` (55–130)** | **`58` (43–96)** | **`17` (9–32)** | **`36` (20–65)** | **`140` (75–215)** | **`6` (5–8)** |

Key takeaway: Strong pages use **dramatically fewer words per screen (~24–44)** and **more breathing room (~100–170px between major sections)** than typical AI layouts.

---

## 4. Playful Genre Spec (`hallmark/references/genres/playful.md`)

For kids, games, learning journeys, and friendly communities (`genre: playful`):
- **Accent:** soft/low-chroma by default; a declared Full-palette or Drenched posture lifts chroma up to **`0.24`** across **3–4 named roles**, each with an explicit job.
- **Surfaces:** `12px` cards, `8px` inputs, solid pills (not blurred glass pills), soft offset shadows, tinted alternating bands.
- **Motion:** pointer-responsive; one small entrance reveal; spring only on primary CTA + one character moment.
- **Allowed:** soft offset shadows, card hover lifts (touch-guarded), one character moment, emoji *inside a sentence*.
- **Refused:** saturated consumer pink/violet without a declared posture, Comic-style fonts, gratuitous bounce everywhere, glass, gradient text, decorative status dots, sticker-pills stamped on every element.

---

## 5. Operate Mode Law (`impeccable/reference/mode-operate.md`)

On working/tool surfaces (Admin, Supervisor, Parent Guide, Settings):
- **The visual world lends FOUR things only:** **type, palette, density, and one signature move.**
- **It never supplies the layout, the navigation model, or the controls.** Keep standard recognizable web navigation and form controls.
- A grey screen with one accent color is *not* restraint — it's an unpolished category default. Give the shell real, deliberate semantic roles (rail/header tint, state colors, selection state, one concrete signature move).

---

## 6. Mixing Registers Inside One Product (`no-slop-design/expression-register.md`)

Registers: `R1 Utility` · `R2 Composed` · `R3 Expressive` · `R4 Experimental`.
- It is **correct** for a student/story view to be **R3** while admin/settings/auth is **R1**.
- **Rules for the seam:**
  1. Transition is explicit (a route, modal, or step) — never mix R3/R4 spectacle and an R1 data table side by side in one viewport with no boundary.
  2. Shared brand tokens (type, core color roles) carry across both registers.
  3. The lower register drops the scale and motion, never the craft.
  4. Document the surface→register map in `DESIGN.md`.

---

## 7. Craft Floor Highlights (`impeccable/reference/craft-floor.md`)

- **Real icons only:** No Unicode glyphs or emoji standing in for UI icons; use one consistent icon library (Lucide) or authored SVG with matching stroke weight.
- **Loaded fonts verified:** Never ship a silent fallback pretending to be the intended display face.
- **No geometric cutouts on organic photos** (circle/polygon/radial masks approximating organic shapes).
- **No loaded historical/militaristic emblems** as ornament.
- **Light vs dark picked by physical use scene** (classroom daylight / tablet use vs night coding), not category cliché.
