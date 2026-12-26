# Motion, Layout Stability & Navigation Laws

> Extracted directly from `emilkowalski/skills` (`emil-design-eng`, `review-animations/STANDARDS.md`, `fix-layout-shift/CATALOG.md`) and `uizze.sh/ui-taste` (`reference/anti-slop-craft.md`).

---

## 1. Frequency-Based Animation Gate (`STANDARDS.md`)

Decide whether something should animate *before* picking a curve:

| Frequency | Decision | Example |
|---|---|---|
| **100+ times/day** | **No animation. Ever.** | Keyboard shortcuts, command palette toggle, rapid search filter |
| **Tens of times/day** | Remove or drastically reduce | Row hovers, sidebar navigation, list cursor movement |
| **Occasional** | Standard animation | Modals, drawers, sheets, toasts, popovers |
| **Rare / first-time** | May add delight | Onboarding, quiz completion trophy, sticker unlock |

Valid purposes only: **spatial consistency**, **state indication**, **explanation**, **feedback**, **preventing jarring change**. "It looks cool" is invalid on frequent UI.

---

## 2. Exact Curves & Durations

**Never use `ease-in` on UI** — it starts slow, delaying the exact frame the user watches. `ease-out` at `200ms` *feels* faster than `ease-in` at `200ms`.

```css
/* Strong ease-out for entering/exiting UI interactions */
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);

/* Strong ease-in-out for on-screen movement / morphing */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);

/* iOS-like drawer / sheet curve (Ionic Framework) */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
```

- Hover / color shift: `ease`
- Constant motion (progress bar, marquee): `linear`
- **Hard durations:**
  - Button press feedback: **`100–160ms`**
  - Tooltips, small popovers: **`125–200ms`**
  - Dropdowns, selects: **`150–250ms`**
  - Modals, drawers, sheets, toasts: **`200–500ms`** (exception to the `300ms` UI ceiling)
  - General UI transitions: **`< 300ms`**

---

## 3. Component Physics & CSS Recipes (`emil-design-eng`)

- **Tactile buttons:**
  ```css
  .button { transition: transform 160ms var(--ease-out); }
  .button:active { transform: scale(0.97); }
  ```
- **Never animate from `scale(0)`:** enter from `scale(0.95) + opacity: 0`.
- **Origin-aware popovers:** `transform-origin: var(--transform-origin);` so menus grow out of their trigger, not dead center.
- **Instant subsequent tooltips:** skip delay and animation once the first tooltip in a toolbar is open.
- **Interruptible CSS transitions over rigid keyframes** for dynamic UI (toasts, drawers): a second incoming toast smoothly interrupts the first.
- **Blur crossfade mask** for imperfect icon/label morphs: briefly apply `filter: blur(2px); opacity: 0.7` over `200ms ease`.
- **Modern entry with `@starting-style`** + percentage `translateY(100%)` / `translateY(-100%)` so animations work regardless of dynamic toast/drawer height.
- **Asymmetric enter/exit timing:** e.g. hold-to-delete `clip-path` fills slowly on `:active` (`2s linear`) and snaps back fast on release (`200ms var(--ease-out)`).
- **Performance rules:** Animate only `transform` and `opacity`; CSS beats JS under main-thread load; use WAAPI for programmatic animations; avoid animating inherited CSS variables on large subtrees.
- **Accessibility & touch guardrails:**
  ```css
  @media (prefers-reduced-motion: reduce) {
    .element { animation: fade 0.2s ease; /* no transform motion */ }
  }
  @media (hover: hover) and (pointer: fine) {
    .element:hover { transform: scale(1.05); }
  }
  ```

---

## 4. Layout Shift Prevention (`fix-layout-shift/CATALOG.md`)

Golden rule: **make the final size known before the content arrives.** The report names the element that *moved*; look for what above or beside it *changed size*.

- **Fonts:** Match fallback metrics (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) generated from actual font files — never guess. Preload only the 1–2 above-the-fold fonts; prefer variable fonts so bold doesn't jump independently. Use inline SVGs with explicit `width` and `height` instead of icon fonts.
- **Images/media/embeds:** Always set intrinsic `width` + `height` (`height: auto; max-width: 100%`) or explicit `aspect-ratio`. Size the **avatar wrapper**, never only the loaded `<img>`, so initials/fallback share the exact box.
- **Dynamic numbers:** Always apply `font-variant-numeric: tabular-nums` on timers, counters, quiz scores, progress rings, and stats so changing digits never shift siblings.
- **Skeletons, overlays, scrollbars:** Skeletons must mirror final dimensions; reserve scrollbar gutter (`scrollbar-gutter: stable`) on scrollable panes when appropriate; use `dvh`/`svh` carefully on mobile viewports.

---

## 5. Navigation Laws (`uizze/reference/anti-slop-craft.md`)

Every screen transition must answer: *what is this destination to here, must the user come back, and what does Back do?*

1. **Push goes deeper; replace moves on.** Push when the user wants to return; replace after one-way events (sign-in wall, completed onboarding, finished session). Back undoes *navigation*, never *events*.
2. **Presentation is meaning.**
   - Multi-step self-contained task → full modal with its own Cancel/Done.
   - Short interruption (picker, filters, options) → sheet/drawer with drag/escape dismiss.
   - Immersive content (chapter player, canvas) → full-screen view with explicit Close.
   - Floating confirm/lightbox/coach mark → overlay above visible screen.
   - If a sheet grows a second step, it was a modal all along. If a link could open it, it should be a route, not only `useState`.
3. **One-way doors leave the stack, but preserve place.** Action-triggered sign-in completes the action *where tapped* instead of dumping the user back at home.
4. **Block Back in exactly two cases:** irreversible request in flight (with visible progress) and unsaved work (confirm first). Transient UI (search, selection mode, open sheet) consumes the first Back, then Back leaves.
5. **Tabs are peers.** No slide between tabs; each tab keeps its own context; re-tapping active tab returns to its root. Full-attention players sit *above* the tabs. Never flash Login before Home on cold start while session state is resolving.
