/**
 * One-command idempotent Appwrite schema provisioning & SCERT Class 1 seeder.
 *
 * Usage:
 *   bun run scripts/seed-appwrite-class1.ts --dry-run
 *   bun run scripts/seed-appwrite-class1.ts --schema-only
 *   bun run scripts/seed-appwrite-class1.ts
 *
 * Environment variables (never hardcoded):
 *   APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_DATABASE_ID, APPWRITE_API_KEY
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ACTIVE_GRADES,
  CLASS_REGISTRY,
  CLASS1_ACTIVITIES,
  CLASS1_CHAPTERS,
  CLASS1_QUESTIONS,
  CLASS1_SUBJECTS,
  CLASS1_UNITS,
  getClass1CompletenessStats,
} from '../src/data/class1Canonical.ts';

interface SchemaAttribute {
  key: string;
  type: 'string' | 'integer' | 'boolean';
  size?: number;
  required: boolean;
}

interface SchemaIndex {
  key: string;
  type: 'key' | 'unique';
  attributes: string[];
}

interface SchemaCollection {
  collectionId: string;
  name: string;
  domain: 'curriculum' | 'operational';
  attributes: SchemaAttribute[];
  indexes: SchemaIndex[];
}

interface AppwriteSchemaFile {
  databaseId: string;
  collections: SchemaCollection[];
}

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const schemaOnly = args.has('--schema-only');

const schemaPath = resolve(process.cwd(), 'scripts/appwrite-class1-schema.json');
const schema = JSON.parse(readFileSync(schemaPath, 'utf8')) as AppwriteSchemaFile;

function safeDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 36);
}

const boardsDocs = [
  {
    id: 'scert-kerala',
    name: 'SCERT Kerala',
    authority: 'State Council of Educational Research and Training, Kerala',
    activeGradesJson: JSON.stringify([...ACTIVE_GRADES]),
    mediumsJson: JSON.stringify(['English', 'Malayalam', 'Arabic']),
  },
];

const classesDocs = CLASS_REGISTRY.map((c) => ({
  id: c.id,
  boardId: c.boardId,
  grade: c.grade,
  name: c.name,
  status: c.status,
  archived: c.archived,
  phase: c.phase,
  order: c.order,
}));

const subjectsDocs = CLASS1_SUBJECTS.map((s) => ({
  id: s.id,
  boardId: 'scert-kerala',
  grade: s.grade,
  code: s.code,
  name: s.name,
  localName: s.localName,
  languageCode: s.languageCode,
  dir: s.dir,
  colorHex: s.colorHex,
  order: s.order,
}));

const unitsDocs = CLASS1_UNITS.map((u) => ({
  id: u.id,
  subjectId: u.subjectId,
  bookResourceId: u.bookResourceId,
  unitNumber: String(u.unitNumber),
  title: u.title.slice(0, 256),
  theme: (u.theme || '').slice(0, 256),
  pageRange: (u.pageRange || '').slice(0, 32),
  languageCode: u.languageCode,
  dir: u.dir,
  order: u.order,
}));

const chaptersDocs = CLASS1_CHAPTERS.map((c) => ({
  id: c.id,
  unitId: c.unitId,
  subjectId: c.subjectId,
  grade: c.grade,
  title: c.title.slice(0, 256),
  summary: c.summary.slice(0, 2000),
  audioScript: c.audioScript.slice(0, 2500),
  audioScriptEn: c.audioScriptEn.slice(0, 2500),
  audioScriptLocal: c.audioScriptLocal.slice(0, 2500),
  languageCode: c.languageCode,
  dir: c.dir,
  toolId: c.recommendedToolId,
  scene3dId: c.recommendedScene3dId,
  vocabJson: JSON.stringify(c.vocabulary).slice(0, 8000),
  globalOrder: c.globalOrder,
  subjectOrder: c.subjectOrder,
}));

const activitiesDocs = CLASS1_ACTIVITIES.map((a) => ({
  id: a.id,
  chapterId: a.chapterId,
  unitId: a.unitId,
  subjectId: a.subjectId,
  stepType: a.stepType,
  engineType: a.engineType,
  title: a.title.slice(0, 256),
  instruction: a.instruction.slice(0, 1000),
  audioInstruction: a.audioInstruction.slice(0, 1000),
  configJson: a.configJson.slice(0, 4000),
  passCriteria: a.passCriteria,
  order: a.order,
}));

const questionsDocs = CLASS1_QUESTIONS.map((q) => ({
  id: q.id,
  chapterId: q.chapterId,
  unitId: q.unitId,
  subjectId: q.subjectId,
  type: q.type,
  prompt: q.prompt.slice(0, 1000),
  audioPrompt: q.audioPrompt.slice(0, 1000),
  optionsJson: JSON.stringify(q.options).slice(0, 2000),
  correctOptionId: q.correctOptionId,
  hint: (q.hint || '').slice(0, 500),
  explanation: (q.explanation || '').slice(0, 1000),
}));

async function main() {
  const endpoint = (process.env.APPWRITE_ENDPOINT || process.env.VITE_APPWRITE_ENDPOINT || '').replace(/\/+$/, '');
  const projectId = process.env.APPWRITE_PROJECT_ID || process.env.VITE_APPWRITE_PROJECT_ID || '';
  const dbId = process.env.APPWRITE_DATABASE_ID || schema.databaseId || 'edunova';
  const apiKey = process.env.APPWRITE_API_KEY || '';

  const seedCounts = {
    boards: boardsDocs.length,
    classes: classesDocs.length,
    subjects: subjectsDocs.length,
    units: unitsDocs.length,
    chapters: chaptersDocs.length,
    activities: activitiesDocs.length,
    questions: questionsDocs.length,
  };

  if (dryRun || !endpoint || !projectId || !apiKey) {
    console.log(
      JSON.stringify(
        {
          mode: dryRun ? 'dry-run' : 'dry-run (missing APPWRITE_API_KEY / endpoint / project)',
          databaseId: dbId,
          collectionsInSchema: schema.collections.length,
          curriculumCollections: schema.collections.filter((c) => c.domain === 'curriculum').length,
          operationalCollections: schema.collections.filter((c) => c.domain === 'operational').length,
          seedCounts,
          completeness: getClass1CompletenessStats(),
        },
        null,
        2,
      ),
    );
    if (!dryRun) {
      console.log('Set APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, and APPWRITE_API_KEY to execute live sync.');
    }
    return;
  }

  const headers = {
    'Content-Type': 'application/json',
    'X-Appwrite-Project': projectId,
    'X-Appwrite-Key': apiKey,
  };

  async function req(method: string, path: string, body?: unknown) {
    const res = await fetch(`${endpoint}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 409) return { conflict: true, status: 409 };
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Appwrite ${method} ${path} failed (${res.status}): ${text.slice(0, 240)}`);
    }
    return { conflict: false, status: res.status, data: await res.json().catch(() => null) };
  }

  // 1. Ensure database exists
  await req('POST', '/databases', { databaseId: dbId, name: 'EduNova AI Class 1' });

  // 2. Ensure all 12 normalized collections, attributes, and indexes exist idempotently
  for (const col of schema.collections) {
    await req('POST', `/databases/${dbId}/collections`, {
      collectionId: col.collectionId,
      name: col.name,
      permissions: [],
      documentSecurity: col.domain === 'operational',
    });

    for (const attr of col.attributes) {
      if (attr.type === 'string') {
        await req('POST', `/databases/${dbId}/collections/${col.collectionId}/attributes/string`, {
          key: attr.key,
          size: attr.size || 256,
          required: attr.required,
        });
      } else if (attr.type === 'integer') {
        await req('POST', `/databases/${dbId}/collections/${col.collectionId}/attributes/integer`, {
          key: attr.key,
          required: attr.required,
        });
      } else if (attr.type === 'boolean') {
        await req('POST', `/databases/${dbId}/collections/${col.collectionId}/attributes/boolean`, {
          key: attr.key,
          required: attr.required,
        });
      }
    }

    for (const idx of col.indexes) {
      await req('POST', `/databases/${dbId}/collections/${col.collectionId}/indexes`, {
        key: idx.key,
        type: idx.type,
        attributes: idx.attributes,
      });
    }
    console.log(`Schema ready: ${col.collectionId} (${col.attributes.length} attrs, ${col.indexes.length} indexes)`);
  }

  if (schemaOnly) {
    console.log('Schema-only provisioning complete.');
    return;
  }

  // 3. Idempotent upsert of all Phase A curriculum documents
  async function upsertBatch(collectionId: string, docs: Record<string, unknown>[]) {
    let created = 0;
    let updated = 0;
    for (const doc of docs) {
      const docId = safeDocId(String(doc.id));
      const res = await req('POST', `/databases/${dbId}/collections/${collectionId}/documents`, {
        documentId: docId,
        data: doc,
      });
      if (res.conflict) {
        await req('PATCH', `/databases/${dbId}/collections/${collectionId}/documents/${docId}`, {
          data: doc,
        });
        updated += 1;
      } else {
        created += 1;
      }
    }
    console.log(`Seeded ${collectionId}: ${created} created, ${updated} updated`);
  }

  await upsertBatch('boards', boardsDocs);
  await upsertBatch('classes', classesDocs);
  await upsertBatch('subjects', subjectsDocs);
  await upsertBatch('units', unitsDocs);
  await upsertBatch('chapters', chaptersDocs);
  await upsertBatch('activities', activitiesDocs);
  await upsertBatch('questions', questionsDocs);
  console.log('Phase A Appwrite seed complete.');
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
