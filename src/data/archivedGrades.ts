/**
 * Phase 1 Grade Quarantine Registry.
 * Strictly activates SCERT Kerala Class 1 (ACTIVE_GRADES = [1]) while preserving
 * Classes 2, 3, and 6 datasets safely in archive status for future phased rollout.
 */

export const ACTIVE_GRADES = [1] as const;
export const ARCHIVED_GRADES = [2, 3, 6] as const;

export interface ClassRegistryRecord {
  id: string;
  boardId: string;
  grade: 1 | 2 | 3 | 6;
  name: string;
  status: 'active' | 'archived';
  archived: boolean;
  phase: 'Phase 1' | 'Phase 2' | 'Phase 3';
  description: string;
  order: number;
}

export const CLASS_REGISTRY: ClassRegistryRecord[] = [
  {
    id: 'class-1',
    boardId: 'scert-kerala',
    grade: 1,
    name: 'Class 1 (Standard I)',
    status: 'active',
    archived: false,
    phase: 'Phase 1',
    description: 'SCERT Kerala Class 1 — 5 subjects, 8 textbooks, 43 units, 101 chapters.',
    order: 1,
  },
  {
    id: 'class-2',
    boardId: 'scert-kerala',
    grade: 2,
    name: 'Class 2 (Standard II)',
    status: 'archived',
    archived: true,
    phase: 'Phase 2',
    description: 'Quarantined behind archive flag until Phase 1 Class 1 verification completes.',
    order: 2,
  },
  {
    id: 'class-3',
    boardId: 'scert-kerala',
    grade: 3,
    name: 'Class 3 (Standard III)',
    status: 'archived',
    archived: true,
    phase: 'Phase 2',
    description: 'Quarantined behind archive flag until Phase 1 Class 1 verification completes.',
    order: 3,
  },
  {
    id: 'class-6',
    boardId: 'ncert-scert',
    grade: 6,
    name: 'Class 6 (Standard VI)',
    status: 'archived',
    archived: true,
    phase: 'Phase 3',
    description: 'Quarantined behind archive flag; zero Class 6 content leaks into Class 1.',
    order: 4,
  },
];

export function isGradeActive(grade: number): boolean {
  return (ACTIVE_GRADES as readonly number[]).includes(grade);
}

export function isGradeArchived(grade: number): boolean {
  return (ARCHIVED_GRADES as readonly number[]).includes(grade);
}

export function getActiveClasses(): ClassRegistryRecord[] {
  return CLASS_REGISTRY.filter((c) => !c.archived);
}

export function getArchivedClasses(): ClassRegistryRecord[] {
  return CLASS_REGISTRY.filter((c) => c.archived);
}
