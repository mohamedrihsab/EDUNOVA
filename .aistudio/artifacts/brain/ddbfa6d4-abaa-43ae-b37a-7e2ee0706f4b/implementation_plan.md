# Enterprise Rebuild Audit & Blueprint — SCERT Kerala Class 1

A comprehensive audit of the current 34,800-line codebase revealed fractured Class 1 data, misclassified subjects, overlapping learning tools, sparse audio guidance, and blob-based persistence. This blueprint establishes a clean enterprise architecture built on Appwrite, scoped strictly to **SCERT Kerala Class 1 (all 8 textbooks, 43 units, 101 chapters, 4 Term-I exam papers)**, delivering a joyful visual-and-audio **5-step mastery-locked learning journey** for children alongside a crisp **Enterprise Admin & Parent Console**.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All four foundational architectural choices below are locked from your review responses. Please approve this blueprint (or request revisions) before any rebuild code changes begin.

- **Confirmed Decision 1 — Backend & Persistence**: Keep **Appwrite** as the backend and refactor its database into clean, normalized collections instead of a single flat state blob.
- **Confirmed Decision 2 — Phase 1 Curriculum Scope**: **SCERT Kerala Class 1 only first (all 8 books)** — quarantine Classes 2, 3, and 6 behind an inactive archive flag so zero higher-grade content leaks into Class 1.
- **Confirmed Decision 3 — Dual-Persona Interface**: **Child-friendly, audio-first Student UI** (ages 5–6, large touch targets, visual cues) paired with a crisp **Enterprise Admin & Parent Console** (mastery analytics, curriculum governance, RBAC, audit trail).
- **Confirmed Decision 4 — Guided Mastery Workflow**: Every single Class 1 unit and chapter follows a **strict 5-step guided flow with mastery lock** and a **Visual + Audio guide on every step** (English, Malayalam, Hindi, and Arabic voice guidance).

> [!NOTE]
> **Recommended Default for Mastery Lock Thresholds**: Scoring **>= 70%** on a chapter's Quick Quiz (and completing the interactive activity) unlocks the next chapter; Parents and Admins can override/unlock individual chapters from the Supervisor Console for students who need extra flexibility.

---

## 1. Comprehensive Codebase & Content Audit

Our live audit examined every curriculum dataset, lesson, question bank, interactive tool, backend collection, and security boundary.

### Quantitative Audit Summary

| Audit Area | Current State | Severity | Impact on Enterprise Quality |
| --- | --- | --- | --- |
| **Parallel Disconnected Curricula** | 8 SCERT books (43 units / 101 chapters) collapsed onto just 7 stub chapters | Critical | 36+9 Malayalam chapters map to 1 stub; 18 Arabic to 1; 15 ICT to 1; 11 Math to 2; 12 English to 2. Progress cannot be tracked per real unit or chapter. |
| **Misclassified Subjects** | ICT filed under `science`; Arabic filed under `malayalam`; 0 `SUBJECTS` rows exist for Class 1 | Critical | Filters, analytics, and reports miscount subjects and show Class 6 subject metadata. |
| **Wrong Cross-Grade Tool Links** | Class 1 Math links to Class 6 *Decimals & Shop*; English *Honeybees* links to *Water Cycle 3D* | High | Confuses 6-year-old learners with irrelevant Class 6 tools. |
| **Scope Leakage** | 30 of 40 chapters (75%), 30 of 40 lessons (75%), and 204 of 444 questions (46%) belong to Classes 2, 3, and 6 | High | Pollutes views, filters, search, and interactive hubs with non-Class-1 material. |
| **Fragmented Practice UX** | 5 overlapping systems (Textbook Check Yourself, Unit Lab, Play & Learn, Studio Tools, 3D Lab) | High | No single clear workflow; students get lost across duplicate menus and scattered buttons. |
| **Thin Chapter Content** | Science, Social/EVS, and Hindi stubs carry only 6 questions and 1 flashcard each | Medium | Uneven mastery coverage compared to Mathematics and Malayalam. |
| **Incomplete SCERT Metadata** | 525 vocab items: 78 missing Malayalam (15%), 422 missing Hindi (80%); 72 of 196 inline questions lack MCQ options (37%) | High | Broken multilingual support and ungradable open-ended questions for Class 1 auto-mastery. |
| **Sparse Audio Guidance** | Only 16 speech/audio references across 34,800+ lines | Critical | Non-reading Class 1 kids cannot navigate instructions, stories, vocabulary, or quiz questions independently. |
| **Blob Persistence** | Only 3 Appwrite collections (`student_states`, `chapter_content`, `syllabus_index`) | Critical | Giant JSON blob blocks multi-device sync, concurrent updates, parent reports, and per-unit mastery locking. |
| **Monolithic Frontend Code** | Top 6 UI files range from 1,071 to 2,082 lines each | Medium | High maintenance cost and brittle cross-screen state propagation. |

### Exact SCERT Kerala Class 1 Inventory (Canonical Phase 1 Scope)

| Textbook | Subject | Medium | Units | Chapters | Inline Vocab | Inline Questions | Inline Activities | Target Subject Key |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Mathematics Vol I / Part A | Mathematics | English | 5 | 5 | 15 | 5 | 20 | `c1-math` |
| Mathematics Vol II / Part B | Mathematics | English | 6 | 6 | 31 | 31 | 51 | `c1-math` |
| ICT — Kalipetti (Playbox) | ICT | English | 3 | 15 | 36 | 29 | 43 | `c1-ict` |
| English Reader Vol II | English | English | 4 | 7 | 63 | 27 | 21 | `c1-english` |
| English — Honeybees | English | English | 2 | 5 | 40 | 13 | 19 | `c1-english` |
| Arabic Reader Vol II | Arabic | Arabic | 6 | 18 | 163 | 34 | 73 | `c1-arabic` |
| Malayalam — Padavali | Malayalam | Malayalam | 9 | 36 | 159 | 48 | 74 | `c1-malayalam` |
| Malayalam — Part 2 | Malayalam | Malayalam | 8 | 9 | 18 | 9 | 18 | `c1-malayalam` |
| **Total (8 Books)** | **5 Core Subjects** | **Multi-Medium** | **43** | **101** | **525** | **196** | **319** | **+ 4 Term-I Papers (45 activities)** |

> [!WARNING]
> **Critical Data Gap to Repair First**: Every one of the 101 SCERT Class 1 chapters must become a **first-class addressable entity** with its own unique ID, subject key, 5-step lesson script, audio narration text, visual cue diagram/3D binding, interactive activity config, and >= 3 auto-gradable MCQ/tap challenges.

---

## 2. User Experience & Visual Design

We are designing **two cohesive experiences** sharing a single enterprise design system, RBAC layer, and Appwrite backend — never mixing dense admin tables into a 6-year-old's learning screen.

### A. Dual-Persona Experience

1. **Class 1 Student World (Child-Friendly, Visual & Audio-First)**
   - **Calm, Focused Navigation**: Single clean top bar with 4 single-line items (`Home`, `My Subjects`, `Play Lab`, `My Stars`) and a subtle profile/audio toggle — zero admin clutter, zero cross-grade switches.
   - **Guided Subject Journey Map**: Home opens directly to a visual roadmap of the student's **5 Class 1 Subjects** (*Mathematics*, *English*, *Malayalam*, *Arabic*, *ICT — Kalipetti*). Each subject unfolds into a clean **Unit Trail** showing locked, current, and completed nodes with star counts and explicit text labels (`Locked`, `In Progress`, `Mastered`).
   - **Large Touch & Audio Controls**: Minimum 48px tap targets for young learners, clear **"Listen"** speaker buttons next to every title, instruction, vocabulary word, and quiz option (with gentle animated speaking indicator only while audio actually plays — never idle pulsing dots).
   - **Bite-Sized Visual Stages**: Replaces dense textbook paragraphs with an illustrated **Two-Zone Sandbox Stage** (60–70% visual/interactive canvas + 30–40% simple control and audio bar).

2. **Enterprise Admin & Parent Console (Clean SaaS Workspace)**
   - **Left Sidebar Navigation (248px)**: Distinct workspaces for **Parent / Supervisor** (`Overview`, `Study Plan`, `Unlock Overrides`, `Progress Reports`, `Audit & Safety`) and **Super Admin** (`Curriculum Manager`, `Unit Authoring`, `Question Bank`, `User & Role Access`, `Appwrite Sync`, `System Audit`).
   - **Single-Elevation High-Density Tables**: Compact 40px rows with right-aligned tabular numbers (`tabular-nums`), live search, status filter tabs, empty states with primary actions, and skeleton loaders.
   - **Mechanism-to-Outcome Transparency**: Every progress card connects a clear goal (e.g., *Math Unit 3: Addition*) → visible evidence (step completion + quiz score + audio time) → next recommended action (retry activity or unlock override).

### B. Visual Identity, Palette & Typography

- **Aesthetic Direction**: Warm-cool daylight clarity for kids paired with crisp slate editorial precision for enterprise governance — zero neon, zero floating pill clutter, zero thick left accent borders.
- **Typography (2+1 Rule)**:
  - *Display & Headings*: `Plus Jakarta Sans` (SemiBold 600 / Bold 700) — friendly geometry with crisp legibility for early readers and clean authority for admin tables.
  - *Body & Prose*: `DM Sans` (Regular 400 / Medium 500), 16px–18px relaxed line height for Class 1 Student screens; 13px–14px compact scannability for Admin/Parent tables.
  - *Multilingual Script Fallbacks*: Clean script-tuned font stacks for **Malayalam** (`Noto Sans Malayalam`), **Arabic** (`Noto Naskh Arabic` with proper `dir="rtl"`), and **Hindi** (`Noto Sans Devanagari`).
  - *Metrics & Formulas*: `IBM Plex Mono` with `tabular-nums` strictly for scores, timestamps, IDs, and aligned math.
- **60-30-10 Color Discipline**:
  - **60% Neutral Canvas**: Soft cool alabaster `#F8FAFC` (light) / deep slate `#0F172A` (dark).
  - **30% Structural Surfaces**: Crisp white `#FFFFFF` / elevated slate `#151C30` with single 1px hairline borders `#E2E8F0` / `#1E293B`.
  - **10% Focused Accents**:
    - Primary Action / Active Step: Royal Indigo `#4F46E5`
    - Audio & Interactive Cue: Cerulean `#0284C7`
    - Mastered / Passed (paired with check icon + text): Emerald `#059669`
    - Locked / Retry Hint (paired with lock/info icon + text): Amber `#D97706`
- **Anti-Slop & Dual-Theme Guarantees**: Unboxed metadata separated by `·`, zero badge sandwiches on cards, complete light/dark token pairs under Tailwind v4 `@custom-variant dark`, and single-line `whitespace-nowrap shrink-0` buttons and nav links.

### C. The Canonical 5-Step Guided Mastery Flow (Every Unit & Chapter)

Every single one of the **101 SCERT Class 1 chapters** inside all **43 units** renders inside ONE unified player with visual step progress and **mastery locking**:

```
┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐
│  1. LISTEN  │──▶│  2. EXPLORE │──▶│   3. PLAY   │──▶│ 4. PRACTICE │──▶│  5. MASTER  │
│  & LEARN    │   │  VISUAL/3D  │   │  & INTERACT │   │  WORKSHEET  │   │    QUIZ     │
└─────────────┘   └─────────────┘   └─────────────┘   └─────────────┘   └─────────────┘
  Audio story +     Interactive       Unit-matched      Guided step       Auto-graded
  animated board    diagram or 3D     manipulative,     checks with       MCQ/tap quiz
  + bilingual       model with        matcher, or       instant audio     (>= 70% unlocks
  read-aloud        voice labels      builder game      hints             next chapter)
```

- **Strict Sequential Lock**: Step *N+1* unlocks only after Step *N* is marked complete; Chapter *C+1* unlocks only when Chapter *C* achieves Mastered status (>= 70% quiz).
- **Unit Milestone Boss Check**: Finishing all chapters in a unit unlocks a joyful **Unit Review Game & Term-I Alignment Check**, awarding a **Unit Star Badge**.
- **Parent / Admin Override**: Supervisors can grant temporary unlock overrides (logged in `audit_logs`) without disabling mastery tracking globally.

### D. Universal Audio & Visual Guide Engine

- **Every Interactive Screen Speaks**: One centralized `AudioGuideService` replaces the current 16 ad-hoc speech calls:
  - Auto-reads instructions when a Class 1 child enters a new step (respecting user mute/autoplay toggle).
  - Highlight-syncs the active sentence or vocabulary card on screen while speaking.
  - Routes voice language cleanly: `en-IN` (English), `ml-IN` (Malayalam), `ar-SA` (Arabic, RTL), `hi-IN` (Hindi) — with clear fallback visual phonetic cues if a device lacks a native OS voice.
  - Provides **speed toggle** (`Slow 0.8x` / `Normal 1.0x`), **Replay**, and **Pause** directly in a compact persistent audio bar.
- **Visual Guidance Everywhere**: Every step pairs spoken guidance with an active visual cue (SVG diagram highlight, 3D part spotlight, counting beads, letter stroke preview, or picture card).

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Normalized Appwrite Schema (Keep Appwrite Backend)**
  - *Chosen Approach*: Replace the single monolithic `student_states` JSON blob with clean, indexed Appwrite collections (`boards`, `classes`, `subjects`, `units`, `chapters`, `activities`, `questions`, `student_profiles`, `chapter_progress`, `quiz_attempts`, `unlock_overrides`, `audit_logs`).
  - *Why*: Enables real multi-device sync, atomic progress saves, instant Parent/Admin analytics queries, safe concurrent edits, and true server-verified mastery locks without migrating hosting infrastructure.
  - *Alternatives Considered*: Keeping the flat JSON blob (fails concurrency, search, and enterprise auditability) or switching to SQL/Firebase (rejected per your preference to stay on Appwrite).

- **Decision 2 — SCERT Kerala Class 1 Only for Phase 1**
  - *Chosen Approach*: Activate a strict server- and client-enforced `ACTIVE_GRADES = [1]` scope. Preserve Classes 2, 3, and 6 data safely in an archived module so zero work is deleted while zero clutter appears anywhere in Class 1.
  - *Why*: Guarantees every button, 3D model, studio tool, question, audio cue, and analytics chart serves SCERT Class 1 with 100% syllabus accuracy before scaling upward to Classes 2, 3, and 6.

- **Decision 3 — Unified 5-Step Chapter Player Replacing Scattered Tools**
  - *Chosen Approach*: Retire duplicate navigation paths (separate Textbook exercises vs. Unit Lab vs. Play & Learn vs. scattered Studio tabs) as top-level confusion. Every interactive studio and 3D model is registered in a **Class 1 Tool Registry** and embedded directly inside Steps 2 & 3 of its matching chapters.
  - *Why*: One predictable mental model for a 6-year-old — open a chapter, follow Steps 1 to 5, earn a star, unlock the next chapter.

- **Decision 4 — Strict Server-Enforced Mastery Locks & RBAC**
  - *Chosen Approach*: Calculate quiz scores, star awards, and unlock eligibility on the Express API server before writing to Appwrite `chapter_progress`. Students can never write `isUnlocked=true` or fetch answer keys.
  - *Why*: Enterprise-grade integrity preserving all existing Appwrite JWT verification, `scrypt` staff passcodes, rate limiting, and cross-student isolation.

- **Decision 5 — Decompose Monoliths Into Domain Modules**
  - *Chosen Approach*: Break up the 1,000–2,080-line views into focused, cohesive feature modules (Player Shell, Audio Guide Bar, Subject Trail, Class 1 Tool Registry, 3D Stage, Admin Curriculum Console, Parent Report Console).
  - *Why*: Dramatically lowers bug rate and prepares the platform for adding Classes 2–10 later by plugging in data, not rewriting UI code.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────────────┐
│                     DUAL-PERSONA REACT + VITE FRONTEND                       │
│                                                                              │
│  ┌────────────────────────────────┐    ┌──────────────────────────────────┐  │
│  │  CLASS 1 STUDENT EXPERIENCE    │    │   ENTERPRISE ADMIN & PARENT      │  │
│  │  • Home: 5-Subject Trail       │    │   • Parent Overview & Reports    │  │
│  │  • Unit Map (43 SCERT Units)   │    │   • Unlock Override Requests     │  │
│  │  • Unified 5-Step Player       │    │   • Admin Curriculum & Authoring │  │
│  │    (Listen→Explore→Play→       │    │   • Question Bank QC Console     │  │
│  │     Practice→Master Quiz)      │    │   • RBAC & Security Audit Logs   │  │
│  └───────────────┬────────────────┘    └────────────────┬─────────────────┘  │
│                  │                                      │                    │
│                  ▼                                      ▼                    │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │  SHARED CORE SERVICES                                                  │  │
│  │  • Universal AudioGuideEngine (EN/ML/HI/AR TTS + sentence highlight)   │  │
│  │  • Class 1 Interactive Tool Registry (Clock, Abacus, Coins, Phonics,   │  │
│  │    Patterns, ICT Paint, Sorting, 3D Models via Three.js)               │  │
│  │  • Strict Auth Client (in-memory Bearer token, safe JSON parsing)      │  │
│  └───────────────────────────────────┬────────────────────────────────────┘  │
└──────────────────────────────────────┼───────────────────────────────────────┘
                                       │ HTTPS + Bearer Auth + RBAC Guard
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                     EXPRESS / VERCEL SERVERLESS API LAYER                    │
│  • /api/v1/auth        (Appwrite JWT + scrypt Admin/Supervisor + revocation) │
│  • /api/v1/curriculum  (Grade-locked hierarchy: Board→Class→Subj→Unit→Ch)   │
│  • /api/v1/progress    (Server-verified 5-step progression & mastery locks)  │
│  • /api/v1/assessments (Server-graded quizzes, answer keys gated to staff)   │
│  • /api/v1/overrides   (Supervisor/Admin unlock overrides + audit logging)   │
│  • /api/v1/ai/*        (Gemini tutor & content QC helper, auth-protected)    │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │ Appwrite Server SDK (scoped keys)
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                       APPWRITE DATABASE (edunova)                            │
│                                                                              │
│  Curriculum Domain (Read-mostly)         Operational Domain (Write-active)   │
│  ├─ boards          (SCERT Kerala)       ├─ student_profiles                 │
│  ├─ classes         (Class 1 active)     ├─ chapter_progress (1 row/ch)      │
│  ├─ subjects        (5 canonical C1)     ├─ quiz_attempts    (graded server) │
│  ├─ units           (43 exact units)     ├─ unlock_overrides (audited)       │
│  ├─ chapters        (101 exact ch.)      ├─ study_plans      (parent tasks)  │
│  ├─ activities      (1+ per chapter)     └─ audit_logs       (immutable)     │
│  └─ questions       (all MCQ-ready)                                          │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Canonical Data Model (Normalized Entities)

| Collection | Key Fields & Relationships | Indexes & Access Rules |
| --- | --- | --- |
| `boards` | `id`, `name`, `activeGrades[]`, `mediums[]` | Read: Authenticated. Write: `super_admin`. |
| `subjects` | `id`, `boardId`, `grade`, `code` (`math`/`english`/`malayalam`/`arabic`/`ict`), `name`, `colorToken`, `order` | Index: `(boardId, grade, order)`. Fixes ICT/Arabic misclassifications. |
| `units` | `id`, `subjectId`, `bookId`, `unitNumber`, `title`, `theme`, `pageRange`, `milestoneQuizId`, `order` | Index: `(subjectId, order)`. Exact 43 SCERT Class 1 units. |
| `chapters` | `id`, `unitId`, `subjectId`, `grade`, `chapterNumber`, `title`, `summary`, `audioScriptEn`, `audioScriptLocal`, `languageCode`, `outcomes[]`, `vocabulary[]`, `visualAssetId`, `scene3dId`, `toolId`, `order` | Index: `(unitId, order)`. Exact 101 first-class chapters (zero stub collapsing!). |
| `activities` | `id`, `chapterId`, `stepType` (`play`/`practice`), `engineType` (`abacus`, `clock`, `coins`, `phonics`, `matcher`, `sorter`, `ict_parts`, `paint`, `sequence`), `configJson`, `passCriteria` | Index: `(chapterId, stepType)`. Drives real interactive steps per chapter. |
| `questions` | `id`, `chapterId`, `unitId`, `type` (`single_choice`/`tap_match`/`sequence`/`count`), `prompt`, `audioPrompt`, `options[]`, `correctAnswer` *(server-only)*, `hint`, `explanation` | Answer key stripped for `student` role until server grades submission. |
| `chapter_progress` | `id`, `studentId`, `chapterId`, `unitId`, `stepStatus` (`{1..5}`), `bestScore`, `stars`, `mastered`, `unlocked`, `updatedAt` | Unique: `(studentId, chapterId)`. Replaces giant JSON state blob. |
| `quiz_attempts` | `id`, `studentId`, `chapterId`, `responses`, `score`, `total`, `passed`, `durationSec`, `submittedAt` | Index: `(studentId, chapterId, submittedAt)`. Written only by server. |
| `unlock_overrides` | `id`, `studentId`, `targetId` (unit or chapter), `grantedBy`, `reason`, `expiresAt` | Audited in `audit_logs`; writable only by `supervisor`/`super_admin`. |
| `audit_logs` | `id`, `actorId`, `actorRole`, `action`, `targetType`, `targetId`, `metadata`, `createdAt` | Append-only; readable only by `super_admin` (and own child by `supervisor`). |

### Interactive Component & State Mapping

| Component / Flow | User Action | State / API Mutation & Recovery |
| --- | --- | --- |
| **Subject Journey Map** | Child taps an unlocked Subject or Unit node | Loads `units` + `chapter_progress` summary; locked nodes show gentle voice hint explaining which chapter to finish first. |
| **Universal Audio Guide Bar** | Tap *Listen*, *Slow*, *Pause*, or *Replay* | Calls `AudioGuideEngine` with chapter's language code; highlights active block; degrades gracefully to visual-only caption if browser lacks voice pack. |
| **5-Step Chapter Player** | Complete Step 1 (*Listen*) → advance to Step 2 (*Explore*) → Step 3 (*Play*) → Step 4 (*Practice*) → Step 5 (*Master Quiz*) | Each completed step sends `POST /api/v1/progress/step` to Appwrite; optimistic UI indicator updates with rollback toast on network failure. |
| **Mastery Quiz Gate** | Child submits Step 5 quiz answers | `POST /api/v1/assessments/submit` grades server-side using hidden keys, awards 1–3 stars, updates `mastered=true` when `>= 70%`, and returns newly unlocked next `chapterId` (or audio-guided retry hint). |
| **Class 1 Tool Registry** | Interacts with Counting Abacus, Analog Clock, Rupee Coins, Phonics Blender, Pattern Mirror, ICT Paint, Sorting Game, or 3D Model | Emits completion event when target criteria met → unlocks Step 4 automatically. |
| **Parent / Admin Override** | Supervisor clicks *Unlock Chapter* with short note | `POST /api/v1/overrides` verifies role & child ownership, writes override + audit entry, refreshes child's trail immediately. |
| **Admin Curriculum QC** | Admin filters chapters missing Hindi/MCQ/audio scripts and saves edits | Validates fields with Zod schema before saving to Appwrite; updates completeness counters live. |

### Phased Rebuild Execution Roadmap

We will execute this rebuild in clean, independently verified phases so the app stays compiling and functional after every phase:

1. **Phase A — Canonical Data Repair & Appwrite Schema Blueprint**
   - Generate clean, normalized SCERT Class 1 dataset covering all **5 true subjects, 8 books, 43 units, 101 unique chapters** (zero stub collapsing, ICT & Arabic reclassified properly, Classes 2/3/6 cleanly archived behind an inactive flag).
   - Convert all **72 open-ended Class 1 questions** into auto-gradable MCQ/tap challenges and backfill missing Malayalam/Hindi vocab labels & audio scripts.
   - Add Appwrite collection schema definitions and one-command idempotent seeding/migration script.
2. **Phase B — Server-Side Progress, Mastery Lock & Grading APIs**
   - Add `/api/v1/progress`, `/api/v1/assessments`, and `/api/v1/overrides` with strict Appwrite persistence (safe in-memory fallback only when Appwrite keys are unset in local dev), server-side grading, answer-key protection, and `audit_logs`.
3. **Phase C — Universal Audio & Visual Guide Engine**
   - Build centralized multilingual `AudioGuideEngine` (EN / ML / HI / AR RTL) with sentence highlight sync, speed control, replay, and accessible captions across every screen.
4. **Phase D — Unified 5-Step Class 1 Student Experience**
   - Build clean **Child-Friendly Student UI**: Home 5-Subject Trail → Unit Map (43 units) → Unified 5-Step Chapter Player (`Listen → Explore/3D → Play → Practice → Master Quiz`) with mastery locks, stars, and mapped Class 1 interactive tools & 3D models (removing Class 6 Decimals/Water-Cycle mismatches).
5. **Phase E — Enterprise Parent & Admin Consoles + Monolith Cleanup**
   - Upgrade Supervisor/Parent console (unit mastery matrix, unlock overrides, Term-I paper readiness) and Super Admin console (101-chapter authoring, audio/MCQ QC tracker, Appwrite sync, RBAC audit viewer).
   - Retire duplicated old views and verify full build, TypeScript lint, RBAC tests, and live click-through verification on Class 1 end-to-end.
