# EduNova AI — Feature Status Tracker

Honest implementation status across preview runtime and standalone Rust backend.

| Feature | Status | Notes |
| --- | --- | --- |
| Responsive Student / Supervisor / Super Admin Shell | Implemented and tested | Role switcher, light/dark themes, reduced motion, custom themes |
| Interactive AI Classroom & Synchronized Blackboard | Implemented and tested | Normalized coordinates, KaTeX math, animated bars/circles/water cycle, student freehand ink |
| Virtual Educator (Ms. Ananya) | Illustrated fallback | Original portrait with breathing/speaking animation; GLB rigged 3D avatar slot documented |
| Female Indian English Voice Narration | Browser fallback | Math speech normalizer + `en-IN` Web Speech API voice selection; Cloud TTS ready for production |
| Live AI Tutor (`Ask Ms. Ananya`) | Server-side Gemini proxy | Calls `/api/v1/ai/tutor` (`gemini-helium`) when `GEMINI_API_KEY` is configured |
| Interactive Fraction Builder Playground | Implemented and tested | Equivalent fraction bars, sliders, exact rational check, like-fraction addition |
| Interactive 3D Lab (Three.js) | Implemented and tested | 5 procedural scenes: Solar System, Earth Day/Night, Water Cycle, 3D Geometry, Electric Circuit |
| Assessment Engine & Question Bank | Implemented and tested | Exact rational fraction evaluation, hints, review flags, printable mode, mastery updates |
| Spaced Repetition Flashcards | Implemented and tested | Bilingual Malayalam support with 1/3/7/14d intervals |
| Supervisor Analytics & CSV Export | Implemented and tested | Recharts stacked weekly bars, weak-area recommendations, task assignment, safety toggles |
| EduCore Content Import & Review | Demo adapter | File/source registration, review & publish workflow, copyright notice |
| Standalone Rust Axum Backend (`apps/api/`) | Source included | Not compiled inside AI Studio JS preview; ready for local Cargo & Docker Compose |
| PostgreSQL + pgvector Schema | Migration included | `apps/api/migrations/0001_initial_schema.sql` |
