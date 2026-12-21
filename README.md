# EduNova AI

An interactive learning ecosystem for school-going children in India featuring role-based portals (Student, Parent/Supervisor, Super Admin), an interactive AI classroom with a synchronized digital blackboard, an original virtual educator fallback (Ms. Ananya), an interactive Three.js 3D Educational Lab, a Fraction Builder playground, an exact-arithmetic assessment engine, spaced-repetition flashcards, and standalone Rust Axum backend source code with PostgreSQL + pgvector migrations.

## Architecture Overview

- **Preview Runtime (This Workspace)**: React + TypeScript + Vite frontend with an Express server (`server.ts`) proxying live Gemini API calls (`/api/v1/ai/tutor`, `/api/v1/ai/generate-questions`, `/api/v1/ai/evaluate-answer`) and a clearly separated local demo persistence adapter (`src/services/apiClient.ts`).
- **Standalone Production Backend (`apps/api/`)**: Rust Axum + Tokio + SQLx service with deterministic rational fraction grading (`src/services/grading.rs`), PostgreSQL + pgvector schema migration (`migrations/0001_initial_schema.sql`), and Docker Compose (`docker-compose.yml`).

## Important Notices

- All bundled chapters, lessons, and questions are **original illustrative content — not verified against an official NCERT or Kerala SCERT textbook edition.**
- Ms. Ananya currently uses an **illustrated educator portrait fallback**; the avatar contract supports replacing it with a licensed rigged GLB/GLTF 3D model.
- Voice narration uses browser Web Speech API (`en-IN` female voice preference with math expression normalization) until Google Cloud Text-to-Speech credentials are configured on the backend.

## Running the Standalone Rust Backend Locally

```bash
cp .env.example .env
docker compose up --build
```

The Rust API listens on `http://localhost:8080/api/v1/health/live`. Run unit tests with:

```bash
cd apps/api && cargo test
```
