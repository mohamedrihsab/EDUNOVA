-- EduNova AI Initial PostgreSQL + pgvector Schema Migration
-- Compatible with PostgreSQL 15+ and pgvector extension

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- IDENTITY & RBAC
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    kind TEXT NOT NULL DEFAULT 'family',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    email TEXT UNIQUE,
    password_hash TEXT,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('super_admin', 'supervisor', 'student')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id),
    organization_id UUID NOT NULL REFERENCES organizations(id),
    preferred_name TEXT NOT NULL,
    grade SMALLINT NOT NULL CHECK (grade BETWEEN 1 AND 12),
    medium TEXT NOT NULL DEFAULT 'English Medium',
    voice_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    ai_chat_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    daily_goal_minutes SMALLINT NOT NULL DEFAULT 45,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE supervisor_student_assignments (
    supervisor_id UUID NOT NULL REFERENCES users(id),
    student_id UUID NOT NULL REFERENCES student_profiles(id),
    PRIMARY KEY (supervisor_id, student_id)
);

-- CURRICULUM ENGINE (Boards, Authorities & Publishers modeled separately)
CREATE TABLE curriculum_authorities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    region TEXT NOT NULL
);

CREATE TABLE education_boards (
    id TEXT PRIMARY KEY,
    authority_id TEXT NOT NULL REFERENCES curriculum_authorities(id),
    name TEXT NOT NULL,
    description TEXT NOT NULL
);

CREATE TABLE subjects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    accent_color TEXT NOT NULL
);

CREATE TABLE chapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    board_id TEXT NOT NULL REFERENCES education_boards(id),
    subject_id TEXT NOT NULL REFERENCES subjects(id),
    grade SMALLINT NOT NULL CHECK (grade BETWEEN 1 AND 12),
    chapter_number SMALLINT NOT NULL,
    title TEXT NOT NULL,
    overview TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'illustrative_unverified',
    source_provenance JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chapter_id UUID NOT NULL REFERENCES chapters(id),
    schema_version TEXT NOT NULL DEFAULT '1.0',
    title TEXT NOT NULL,
    structured_blocks JSONB NOT NULL,
    review_status TEXT NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- EDUCORE DOCUMENT CHUNKS & VECTOR EMBEDDINGS (RAG)
CREATE TABLE document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chapter_id UUID REFERENCES chapters(id),
    page_number INT,
    content TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'en-IN',
    checksum TEXT NOT NULL,
    embedding vector(768),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_chunks_chapter ON document_chunks(chapter_id);

-- QUESTION BANK & ASSESSMENTS (Answer keys strictly server-side)
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chapter_id UUID REFERENCES chapters(id),
    question_type TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    cognitive_level TEXT NOT NULL,
    marks NUMERIC(5,2) NOT NULL DEFAULT 1,
    prompt_text TEXT NOT NULL,
    options JSONB,
    answer_key JSONB NOT NULL,
    explanation TEXT NOT NULL,
    hint TEXT,
    common_mistake TEXT,
    concept_tag TEXT NOT NULL,
    verification_status TEXT NOT NULL DEFAULT 'draft',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE assessment_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES student_profiles(id),
    chapter_id UUID REFERENCES chapters(id),
    score NUMERIC(6,2) NOT NULL,
    total_marks NUMERIC(6,2) NOT NULL,
    responses JSONB NOT NULL,
    duration_seconds INT NOT NULL,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE concept_mastery (
    student_id UUID NOT NULL REFERENCES student_profiles(id),
    concept_tag TEXT NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    correct INT NOT NULL DEFAULT 0,
    mastery_level TEXT NOT NULL DEFAULT 'Not started',
    last_practiced TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (student_id, concept_tag)
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES users(id),
    action TEXT NOT NULL,
    target_resource TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
