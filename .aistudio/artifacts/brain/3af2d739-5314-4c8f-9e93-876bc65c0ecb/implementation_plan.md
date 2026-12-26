# EduNova AI — Voice, Free Textbook Teacher & Full Class 1 AI Classroom Plan

This four-phase plan fixes all four major issues found during the guided audit: audible classroom teacher narration, Indian English default chapter story listening with an installed-voice picker guide, a free zero-key Textbook Teacher that automatically uses live Gemini Flash when credits are available, and complete Class 1 AI Class Teacher access across all 101 chapters.

## User Review & Critical Decisions

> [!IMPORTANT]
> All four product choices below were confirmed during the clarification step and govern this plan.

- **Free AI Teacher Engine (Confirmed)**: Build an instant, zero-key **Textbook Teacher** grounded directly in the app's SCERT curriculum data (101 Class 1 chapters, activities, vocabulary, and Class 2/3/6 lessons). The server continues to try live **Gemini Flash (`gemini-helium`)** first and automatically falls back to the clearly labeled **Offline Textbook Teacher** whenever the project returns billing/quota errors (`402`, `429`, or unconfigured key).
- **Class 1 AI Teacher Access (Confirmed)**: Give Class 1 learners access to Ms. Ananya from **three places**: inside every Class 1 chapter (embedded quick-ask teacher drawer), in the **Class 1 mobile bottom navigation bar**, and inside the full **AI Classroom** covering all 101 Class 1 chapters.
- **Chapter Story Default Language (Confirmed)**: Default every bilingual Class 1 chapter story (including all 63 Malayalam and Arabic chapters) to **Indian English (`en-IN`)**, with one-tap toggles for Malayalam (`ML`) or Arabic (`AR`).
- **Missing Indian English Voice Handling (Confirmed)**: Fix the speech engine for reliable playback and surface a clear, friendly **Indian English Voice Picker & Setup Guide** whenever a device lacks an installed `en-IN` voice pack.

> [!NOTE]
> Per platform truthfulness rules, offline Textbook Teacher replies are always transparently marked as **Textbook Teacher (Free · Offline)**, while live responses are marked **Gemini Flash (Live)**. No API key input fields or fake simulated LLM claims will be added.

---

## 1. Overview & Core Concept

- **What It Does**: Turns EduNova AI's teacher voice, chapter story audio, and Q&A tutor into a reliable, audible, zero-key experience across phones, tablets, and desktops—with every single Class 1 chapter connected to an interactive AI Class Teacher lesson.
- **Target Audience / Persona**: Class 1 students (ages 5–7), parents/supervisors guiding daily study on mobile phones, and older EduNova students (Classes 2, 3, and 6) using the AI Classroom.
- **Key Value**: Students immediately hear clear narration, understand chapter stories in Indian English by default (with native-script switching), get helpful curriculum-grounded teacher answers without waiting on API keys or billing credits, and can reach Ms. Ananya inside every Class 1 chapter on both desktop and mobile.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Listening to a Class 1 Chapter Story (Indian English Default)**
   - Student opens any Class 1 chapter (Math, English, Malayalam, Arabic, or ICT).
   - Story Audio Bar defaults to **EN (Indian English)** with one-tap **ML** or **AR** switch buttons for bilingual chapters.
   - Tapping **Listen** immediately plays aloud synchronously from the user gesture, highlights sentences as they are read, and advances cleanly through the story.
   - If the device has no installed Indian English voice, a quiet inline amber notice explains why the browser may sound different and opens the **Voice Picker & Setup Guide** listing detected voices on that device plus simple OS steps (Android, iOS, Windows, macOS, Chrome) to enable an Indian English voice.

2. **Hearing the AI Class Teacher (Audible by Default)**
   - Student opens AI Classroom or presses **Read Aloud / Play** on a slide.
   - Tapping **Read Aloud** simultaneously unmutes the shared global audio engine, resumes Chromium's speech queue, and starts speaking the current slide immediately inside the click handler (satisfying mobile/iframe autoplay rules).
   - When the student taps **Read Aloud** while paused or at the end of a slide, it immediately reads the current slide aloud without requiring a separate resume click.
   - Inline voice feedback clearly shows whether narration is speaking aloud, muted, using a fallback browser voice, or highlighting visually because no voices are installed.

3. **Asking Ms. Ananya Questions (Zero-Key Textbook Teacher + Auto Gemini Flash)**
   - Student types or taps a quick prompt (*Explain simply*, *Give an example*, *Say in Malayalam*, *Ask me a question*, *Why does this work?*).
   - Backend checks live **Gemini Flash (`gemini-helium`)**. When Gemini responds, the teacher card displays **Gemini Flash · Live**.
   - When Gemini returns `402` (credits depleted), `429` (rate limit), or no key is available, the **Textbook Teacher** answers immediately using that exact chapter's story notes, objectives, vocabulary translations, worked examples, activities, and quiz hints—displayed honestly as **Textbook Teacher · Free Offline**.
   - A subtle **Retry Live** action lets users re-check Gemini whenever credits become available later, without blocking study or showing a dead-end error wall.

4. **Reaching Ms. Ananya Anywhere in Class 1**
   - **Mobile Bottom Bar (Class 1)**: Balanced 5-tab thumb navigation (`Journey`, `Teacher`, `Play`, `3D Lab`, `Awards`) with ≥ 44px touch targets and compact height respecting the mobile sticky budget.
   - **Inside Every Class 1 Chapter**: An **Ask Teacher** button sits beside the chapter header and opens a slide-over/inline guided drawer showing Ms. Ananya's chalkboard summary, quick-listen narration in Indian English, vocabulary helper, and Q&A box scoped to that exact chapter.
   - **Full AI Classroom (All 101 Chapters)**: Dynamic chapter-to-lesson synthesis turns all 101 canonical Class 1 chapters into rich, playable blackboard lessons—fixing the 3 mislabeled legacy subject entries and ensuring Math, English, Malayalam, Arabic (with RTL board alignment), and ICT are all present and selectable.

### Visual Identity & Theme

- **Aesthetic Direction**: Warm, uncluttered educational studio matching the existing EduNova light/dark design system (`Plus Jakarta Sans` / display pairing, tabular numerals for progress and lesson counters, crisp hairline borders over nested card clutter).
- **Color Palette & Mood**: Preserves the 60-30-10 balance—60% neutral canvas (`slate-50` / `#0B1020`), 30% quiet surface panels with subtle hairline dividers, 10% purposeful focal accents (`indigo` for classroom navigation, `sky` for audio listening, `emerald` for live Gemini Flash / nominal voice ready, `amber` for offline textbook mode / missing-voice notices). Every status pairs color with an explicit icon and plain text label (no hue-only indicators, no pulsing dots on static labels).
- **Typography & Metadata Discipline**: Clean unboxed metadata using `·` separators (e.g., `Class 1 · Arabic · Free Offline Teacher`) rather than stacked pill badges. Single-line buttons (`whitespace-nowrap shrink-0`), balanced headings, and no thick left-edge accent stripes.
- **Responsive & Motion**: Smooth ≤ 200ms compositor transitions for the chapter teacher drawer and voice picker panel. Two-zone classroom layout keeps the blackboard prominent on desktop (60–70% focus) and stacks cleanly on narrow mobile viewports with zero overlapping controls.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Hybrid Live Gemini Flash + Built-In Textbook Teacher**
  - *Chosen Approach*: Keep server-side Gemini Flash (`gemini-helium`) as the automatic primary engine, and pair it with a structured, curriculum-grounded **Textbook Teacher** engine when Gemini is unavailable (`402`, `429`, missing key).
  - *Why*: Eliminates the blocking prepayment error completely with zero API keys, instant response latency, child-safe accuracy tied strictly to SCERT textbook content, and full transparency (honest source label on every reply).
  - *Alternatives Considered*: Browser-side open-weights LLM (~300–900 MB download, slow and unreliable on budget phones) was skipped for speed and reliability; keeping a hard error wall was rejected because learners need working study help now.

- **Decision 2 — Default Story Audio to Indian English with Instant Local-Script Switch**
  - *Chosen Approach*: Initialize bilingual chapters to `en-IN` audio by default while keeping `ML` and `AR` one tap away.
  - *Why*: Ensures young learners and parents immediately hear consistent Indian English narration across all 101 chapters, while preserving authentic Malayalam and Arabic script listening whenever wanted.

- **Decision 3 — Strict Voice Selection + Transparent Voice Picker Guide**
  - *Chosen Approach*: Never silently substitute a US/UK voice as "Indian English". Detect installed voices accurately, allow users to pick a preferred installed voice (saved locally in preferences), and show device-specific instructions when no Indian English voice is installed.
  - *Why*: Web browsers only expose voices installed on the user's device; without a picker and guide, users cannot tell why an accent sounds American/British or how to enable Indian English.

- **Decision 4 — Dynamic Generation of All 101 Class 1 Classroom Lessons**
  - *Chosen Approach*: Build a clean lesson adapter that converts all 101 canonical Class 1 chapters into structured multi-block animated blackboard lessons (preserving the rich hand-crafted blocks where available and generating accurate blocks from each chapter's real story, objectives, vocabulary, activities, and quiz hints for the rest). Also fix subject labels for ICT (`ICT`) and Arabic (`Arabic`).
  - *Why*: Guarantees zero missing chapters, eliminates stale mislabeled subjects, and keeps the bundle compact without duplicating textbook content by hand.

- **Decision 5 — Safe Synchronous Audio Activation**
  - *Chosen Approach*: Trigger `audioGuide.speak()` directly inside user click handlers, automatically clear global mute on explicit Play/Read Aloud actions, set explicit volume (`1.0`), and safely call `resume()` on Chromium's synthesis queue without deadlocking cancel/speak calls.
  - *Why*: Fixes the primary silent-teacher bugs across desktop Chrome, Safari, mobile browsers, and sandboxed iframes.

---

## 4. Technical Architecture & Data Strategy

### System & Component Architecture

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                         Student & Parent Browser                         │
│                                                                          │
│  ┌────────────────────┐   ┌─────────────────────┐   ┌─────────────────┐  │
│  │  Class 1 Journey   │   │   AI Classroom      │   │  Mobile Bottom  │  │
│  │  & Chapter Player  │◄─►│   (All 101 Class 1  │◄─►│  Nav (5 Tabs:   │  │
│  │  + Story Audio Bar │   │    + Grades 2/3/6)  │   │  incl. Teacher) │  │
│  │  + Ask Teacher     │   │  + Live Read Aloud  │   │                 │  │
│  │    Drawer          │   │  + Mode Indicator   │   │                 │  │
│  └─────────┬──────────┘   └──────────┬──────────┘   └─────────────────┘  │
│            │                         │                                   │
│            ▼                         ▼                                   │
│  ┌──────────────────────────────────────────────┐   ┌─────────────────┐  │
│  │      Single Audio Engine (audioGuide)        │   │  Voice Picker   │  │
│  │  • Global unmute & gesture-safe playback     │◄─►│  & OS Setup     │  │
│  │  • Explicit volume + queue resume safety     │   │  Guide Panel    │  │
│  │  • Strict en-IN + ML/HI/AR routing           │   │  (saved pref)   │  │
│  └──────────────────────────────────────────────┘   └─────────────────┘  │
│            │                                                             │
│            ▼                                                             │
│  ┌──────────────────────────────────────────────┐                        │
│  │  Class 1 Lesson Adapter (101 Chapters)       │                        │
│  │  • Real story, objectives, vocab, RTL Arabic │                        │
│  │  • Correct subject tags (Math/EN/ML/AR/ICT)  │                        │
│  └──────────────────────┬───────────────────────┘                        │
└─────────────────────────┼────────────────────────────────────────────────┘
                          │ POST /api/v1/ai/tutor
                          ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                        Serverless / Express API                          │
│                                                                          │
│  ┌──────────────────────┐     402 / 429 / No Key    ┌─────────────────┐  │
│  │  Gemini Flash Proxy  │ ────────────────────────► │  Curriculum     │  │
│  │  (gemini-helium)     │                           │  Textbook       │  │
│  │  status: live        │                           │  Teacher Engine │  │
│  └──────────┬───────────┘                           │  status:        │  │
│             │                                       │  textbook_free  │  │
│             └───────────────────┬───────────────────┘─────────────────┘  │
│                                 ▼                                        │
│                     Grounded Structured Response                         │
│             (title, spoken_text, board_note, steps,                      │
│              source_mode, matched_chapter, follow_ups)                   │
└──────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Audio Preferences State** (`localStorage`): Stores reading speed (`rate`), `muted`, `autoRead`, and the user's optional `preferredVoicesByLang` map so a chosen Indian English voice persists across reloads.
- **Tutor Response Envelope**: Extends the existing tutor JSON contract with explicit provenance fields (`sourceMode: 'gemini_live' | 'textbook_offline'`, `modelLabel`, `fallbackReason` when offline) so the interface always displays an honest label and lets users retry live Gemini when desired.
- **Class 1 Lesson Catalog**: Combines curated lessons with dynamically synthesized multi-block lessons generated from the canonical 101-chapter dataset—giving every chapter a deterministic `lessonId`, accurate `subject`, `unitTitle`, `dir` (`rtl` for Arabic), trilingual objectives/narration, board drawing commands, and quick-prompt context.
- **Active Classroom Context**: Tracks the selected `chapterId` / `lessonId` so clicking **Ask Teacher** or **Open in AI Classroom** from any Class 1 chapter lands directly on that exact chapter.

### Interactive Component & State Mapping

- **Audio Bar & Voice Picker Guide**: Clicking **Listen** unmutes if muted, starts reading synchronously, highlights the active sentence, and tracks progress. Clicking **Change Voice** opens the voice selector showing detected Indian English voices first (plus optional manual selection of any installed voice) alongside concise OS setup instructions when `hasNativeVoice` is `false`.
- **Classroom Playback Controls**: Clicking **Read Aloud** calls `audioGuide.setMuted(false)` and speaks the active slide text immediately in the click handler (also restarting cleanly if paused or finished). Changing language updates both board captions and speech routing immediately.
- **Classroom & Chapter Teacher Q&A**: Submitting a question or tapping a mode chip (*Simple*, *Example*, *Malayalam*, *Hint*, *Why?*) sends the question plus active chapter context to the tutor endpoint. If live Gemini returns `402`/`429`/unconfigured, the API automatically produces a structured **Textbook Teacher** reply grounded in the chapter's actual story, vocabulary, activities, and quiz hints (with working **Listen**, **Pin to Board**, and **Retry Live** actions).
- **Class 1 Navigation & Chapter Drawer**: Selecting **Teacher** on the mobile bottom bar opens AI Classroom for Class 1; tapping **Ask Teacher** inside any chapter opens the focused inline/drawer teacher scoped to that chapter, with one tap to expand into the full animated blackboard.

### Four-Phase Implementation Sequence

1. **Phase 1 — Audible AI Class Teacher & Audio Engine Reliability**
   - Make `Read Aloud` synchronously unmute and speak inside click gestures, add explicit volume (`1.0`) and safe queue `resume()` handling in the shared audio engine, fix paused/end-of-slide restart behavior, and surface honest voice/mute status directly in the Classroom toolbar.
2. **Phase 2 — Indian English Story Defaults & Voice Picker Guide**
   - Default all Class 1 bilingual chapter stories to Indian English (`en-IN`) with one-tap `ML`/`AR` toggles, enable the missing-voice notice for `en-IN` (previously suppressed), add a saved **Preferred Voice Picker** and concise device voice-pack guide (Android, iOS, Windows, macOS, Chrome).
3. **Phase 3 — Zero-Key Free Textbook Teacher + Automatic Gemini Flash**
   - Add the server-side curriculum-grounded **Textbook Teacher** engine covering all 101 Class 1 chapters plus Classes 2, 3, and 6 lessons, vocabulary, examples, Socratic prompts, and translations. Automatically return live Gemini Flash (`gemini-helium`) when credits/quota succeed and transparently return **Textbook Teacher · Free Offline** when Gemini returns `402`/`429`/unconfigured, replacing the blocking error banner with a working teacher and a **Retry Live** control.
4. **Phase 4 — Full Class 1 AI Teacher Across All 101 Chapters & Mobile Nav**
   - Build the dynamic lesson adapter so all 101 Class 1 chapters have playable animated blackboard lessons (correcting ICT and Arabic subject labels and supporting Arabic RTL boards), add **Teacher** to the Class 1 mobile bottom navigation bar, add the **Ask Teacher** drawer inside every Class 1 chapter, and wire one-tap jump between a chapter and its full AI Classroom lesson.

### Verification Plan

- Compile and type-check (`compile_applet` + `lint_applet`) after all phases complete.
- Run automated API tests verifying the tutor endpoint returns a grounded `textbook_offline` answer (HTTP `200`, never a blocking `402` dead end) when Gemini credits are depleted, while still attempting `gemini-helium` first.
- Verify all 101 Class 1 chapters map to valid AI Classroom lessons with correct subjects (`Mathematics`, `English`, `Malayalam`, `Arabic`, `ICT`) and RTL layout on Arabic chapters.
- Verify zero raw `window.speechSynthesis` calls outside the shared audio engine, zero `window.alert`/`confirm` calls, strict `en-IN` voice selection logic, and clean mobile/responsive navigation.
