# EduNova AI — Implementation Roadmap

## Completed Vertical Slice (Preview + Standalone Source)
- Role-based portals (Student, Supervisor, Super Admin)
- Original illustrative curriculum dataset (2 boards modeled separately, 6 subjects, 12 chapters)
- Interactive AI Classroom with synchronized normalized-coordinate blackboard and KaTeX formulas
- Live server-side Gemini AI Tutor route (`/api/v1/ai/tutor`, `/api/v1/ai/generate-questions`, `/api/v1/ai/evaluate-answer`)
- Interactive Fraction Builder & 5 procedural Three.js 3D Educational Lab scenes
- Deterministic exact rational assessment engine & automatic mastery tracking
- Standalone Rust Axum backend scaffold (`apps/api/`), PostgreSQL + pgvector migration, and `docker-compose.yml`

## Next Production Milestones
1. Deploy `apps/api` with PostgreSQL + pgvector and execute `sqlx migrate run`.
2. Add Argon2id password authentication, server-side sessions, and organization isolation middleware.
3. Implement PDF OCR worker pipeline (Malayalam & Hindi Unicode extraction) in Rust.
4. Integrate Google Cloud Text-to-Speech (`en-IN` neural female voice) with audio caching.
5. Attach licensed rigged GLB/GLTF 3D avatar model with viseme lip-sync into the Ms. Ananya slot.
6. Run `cargo test`, Vitest, and Playwright E2E test suites in CI.
