# Copywriting, Anti-Slop Taxonomy, Worst-Case QA & Review Rubric

> Extracted directly from `taste-skill/references/copy-tells.md`, `no-slop-design/references/{anti-slop.md,content-microcopy.md,review-checklist.md}`, `design-anti-slop/patterns/{visual,structural,conceptual}.md`, `no-slop-ui/references/banned-patterns.md`, `emilkowalski/skills/break-ui/CATALOG.md`, `anthropics/skills/frontend-design/SKILL.md`, and `impeccable/reference/audit.md`.

---

## 1. Copywriting & Two Generations of AI Tells

### Core Microcopy Rules (`anthropic/frontend-design` + `no-slop-design/content-microcopy.md`)
- **Same verb end-to-end:** Button `"Publish"` → toast `"Published"`. Never `"Submit"`, `"OK"`, `"Yes/No"`, `"Click here"`, or `"Learn more"`.
- **Front-load meaning:** First 2–3 words carry the action or outcome (`"Verify your email to continue"`, not `"In order to continue, you will need to verify..."`).
- **Sentence case** everywhere on buttons, tabs, labels, headings (proper nouns only capitalized).
- **≤ 25 words per sentence** (GOV.UK rule); one idea per sentence.
- **Active voice & honest errors:** Errors don't apologize and never stay vague — state what happened and how to fix it. Empty screens invite the next action.
- **Bad → Good:**
  - `Submit` → `Create account` / `Save changes` / `Send message`
  - `Click here` → `Download report (PDF, 2 MB)`
  - `Whoopsie, gremlins ate your upload` → `Upload failed. File exceeds 25 MB.`
  - `Manage your resources` → `Rename, move, or delete folders`
  - `We're excited to announce dark mode!` → `Dark mode is available in Settings > Appearance.`
  - `Trusted by thousands` → real count (only if supplied) or omit.

### Gen-1 & Gen-2 Copy Tells (`taste-skill/copy-tells.md`)
- **Gen-1 banned words:** `delve`, `tapestry`, `testament to`, `realm`, `embark`, `beacon`, `multifaceted`.
- **Gen-1 capped words (warn):** `innovative`, `streamlined`, `curated`, `high-quality`, `hassle-free`.
- **Dead metaphors:** `landscape`, `ecosystem`, `journey` (unless literal travel), `"in the X space"`, `hub`.
- **Gen-1 residue / shapes:** `"Certainly!"`, `"I hope this helps"`, lorem ipsum, trailing `-ing` riders (`", ensuring a smooth start"`), em-dash spam (`—`), exclamation marks in body copy.
- **Gen-2 tells (caught even when Gen-1 is avoided):**
  - **The house voice:** warm, wry, modest, literary — identical for every product.
  - **Invented specifics:** fake timestamps (`"6:12 a.m., Room 9"`), fake batch numbers (`"Batch No. 047"`), fake percentages (`"38% fewer..."`).
  - **Two-fragment headings (`"X. Y."`):** cap 1 (`"Twelve rooms. Three ways to stay."`).
  - **Contrast frames (`"X isn't Y, it's Z"`):** cap 2 per page.
  - **Negation runs:** cap 1 (`"No forms, no back-and-forth."`).
  - **Virtue words about ourselves:** `honest`, `calm`, `quiet`, `actually`, `genuinely`.
  - **The dry closer / cute footer sign-off.**

---

## 2. The 25 Named Anti-Patterns (`design-anti-slop`)

- **Visual (`V1–V9`):** `V1` purple/indigo gradient · `V2` single-weight geometric sans with flat hierarchy · `V3` thick sans headline with gradient fill · `V4` uniform `rounded-2xl` on every surface · `V5` unrestyled Lucide/Hero icons · `V6` ubiquitous `shadow-sm` drop shadows · `V7` random gradient blobs & radial glows · `V8` glassmorphic cards on purple backdrop · `V9` AI-generated 3D clay illustrations.
- **Structural (`S1–S9`):** `S1` canonical SaaS hero · `S2` 3-box feature grid · `S3` logo soup · `S4` stock-feel testimonial carousel · `S5` bento grid dashboard showcase · `S6` uniform-everything page · `S7` generic dashboard sidebar · `S8` 4-KPI-card row · `S9` decorative chart.
- **Conceptual (`C1–C7`):** `C1` aspirational-but-empty headline · `C2` verb slop in body copy · `C3` section-level genericity · `C4` abstract demo visual instead of real product · `C5` no point of view · `C6` fake specificity · `C7` missing functional states.

---

## 3. Over-Correction Slop (`no-slop-design/anti-slop.md §8`)

Anti-defaults that became their own clichés when worn as a costume instead of earned by the brief:
- **Brutalism worn whole** (2px black borders + hard shadows + hot pink) without counter-cultural/zine brief.
- **"Technical mono" / terminal-core** (`[ ]`, `//`, mono everywhere) on non-developer products.
- **Editorial serif costume** (Instrument Serif italics + `"Vol. 01"` + thin rules) outside publishing/heritage.
- **Cream + terracotta "warm minimal"** when the category is already saturated with it.
- **Label/value ledger site** (every section turned into a spec table).
- **Text-only "honest" page** with zero imagery for a visual/tactile product.
- **Register mismatch** (kids/festival/hotel page styled like a dry B2B dashboard, or vice versa).
- **Gray `"[Photo: ...]"` placeholders** in delivered prototypes.

---

## 4. Operational UI Hard Bans (`no-slop-ui/banned-patterns.md`)

- Floating detached rounded sidebar → use fixed sidebar, solid bg, `1px` `border-right`.
- Hero banner inside an internal dashboard → one clear functional title.
- Dramatic shadows → **`box-shadow: 0 2px 8px rgba(0,0,0,0.08)`** max on utility surfaces.
- Pill buttons everywhere → `6–10px` radius max on operational UIs.
- Animated underline / floating labels → visible label *above* input + `outline: 2px solid var(--ring)`.
- Sliding pill tabs → underline or border indicator on utility screens.
- Status dots via `::before` pseudo-elements → real inline badge or icon.
- `transform: translateX(2px)` on nav hover → subtle background color shift only.
- Conic-gradient donuts, gradient borders, cyan-on-dark-blue, `"Live"` nav badge clutter.

---

## 5. Worst-Case Break-UI QA Fixtures (`emil/break-ui/CATALOG.md`)

Stress-test rows, cards, badges, search, and avatars with realistic edge values (especially critical for **Kerala multilingual Class 1** — English, Malayalam, Hindi, Arabic RTL):
- **Long compound/diacritic names:** `Aleksandra Wiśniewska-Kowalczyk`, `Christopher Alexander Montgomery III` (naive initials → `CI`), `Đặng Thị Ngọc Hân` (stacked diacritics clipped by tight `line-height` + `overflow: hidden`), `María José de la Cruz y Fernández` (lowercase particles).
- **Short & sparse:** `Jo`, `J` (tiny click target), missing name (email fallback), `"  Sam   Lee "` (repeated spaces).
- **Non-Latin & RTL:** `نور الهدى عبد الرحمن` (Arabic RTL — icons/punctuation flip without `dir="auto"`), `王秀英` (CJK, no spaces), Malayalam conjuncts & Devanagari matras (never clip with tight `overflow: hidden`).
- **Emoji & surrogate pairs:** `🦊 Fox` (`.charAt(0)` returns broken ``), ZWJ sequences (`👩🏽‍💻 Priya` — `.length` is 7+, naive slicing corrupts glyph).
- **Unbreakable strings:** `bartholomew.fitzgerald@northwind-industries-holdings.example.com` (requires `overflow-wrap: anywhere`), long URLs/UUIDs/filenames (`Q3 Board Deck — FINAL (revised) v12 [approved].pdf` — middle-truncate so version/extension stay visible).

---

## 6. Review Scoring, Severity & Studio Test

### Audit Severity (`impeccable/audit.md` — Health Score `/20`)
- **P0 Blocking:** Prevents task completion. Fix immediately.
- **P1 Major:** Significant friction or WCAG AA violation. Fix before release.
- **P2 Minor:** Annoyance, workaround exists. Fix next pass.
- **P3 Polish:** Nice-to-fix, minimal user impact.

### Gate Grading (`no-slop-design/review-checklist.md`)
- **Floor gates:** Brief/research fidelity, UX/flow, Accessibility, Slop/originality. Overall = **worst of the floor gates**, then average of the rest.
- Grades: **`A`** ship as is · **`B`** ship after polish list · **`C`** functional but generic — needs revision pass · **`D`** visible AI/template slop or major UX defect · **`F`** blocker. **Nothing below B ships.**
- **Rule:** *Refine or redesign, never split the difference.* Polishing a wrong direction only creates expensive slop.

### The 5-Question Studio Test
1. Would a respected studio put its name on this? If not, what would they change first?
2. Cover the logo. Whose product is this?
3. What is the one thing a first-time viewer remembers?
4. Where is the boldness spent? (One place — if everywhere, nowhere.)
5. What would you remove if forced to remove one thing? **Remove it.**

### Terminal Verdict (`no-slop-ui`)
- **`PASS`** — Floor clear, register respected, zero hard ban violations, real states intact.
- **`REVISE`** — 1 hard ban violation OR 2+ failed checklist items (smallest useful fix).
- **`ESCALATE`** — UI fix conflicts with data correctness, security/auth, accessibility, or curriculum requirements.
