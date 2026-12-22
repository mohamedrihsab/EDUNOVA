import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  LockOpen,
  Lock,
  ShieldCheck,
  Search,
  RefreshCw,
} from 'lucide-react';
import {
  APPWRITE_CLASS1_SCHEMA,
  CLASS1_CHAPTERS,
  CLASS1_SUBJECTS,
  CLASS1_UNITS,
  getClass1CompletenessStats,
} from '../../data/class1Canonical';
import type {
  ChapterProgressRecord,
  Class1AuditLogEntry,
  Class1LockConfig,
  QuizAttemptRecord,
  UnlockOverrideRecord,
} from '../../../api/_lib/class1ProgressStore';
import {
  fetchClass1Audit,
  fetchClass1Progress,
  grantClass1Override,
  revokeClass1Override,
  updateClass1LockConfig,
} from '../../services/class1Api';

interface Class1AdminPanelProps {
  studentId: string;
  studentName: string;
  isSuperAdmin?: boolean;
}

type ConsoleTab = 'mastery' | 'qc' | 'schema' | 'audit';

export const Class1AdminPanel: React.FC<Class1AdminPanelProps> = ({
  studentId,
  studentName,
  isSuperAdmin = false,
}) => {
  const [tab, setTab] = useState<ConsoleTab>('mastery');
  const [progress, setProgress] = useState<ChapterProgressRecord[]>([]);
  const [overrides, setOverrides] = useState<UnlockOverrideRecord[]>([]);
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<Class1AuditLogEntry[]>([]);
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [onlyMissingMl, setOnlyMissingMl] = useState(false);
  const [busyChapterId, setBusyChapterId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [lockConfig, setLockConfig] = useState<Class1LockConfig>({
    unitLocksEnabled: false,
    stepLocksEnabled: false,
    masteryPassPercent: 70,
    updatedBy: 'system-default',
    updatedAt: '',
  });
  const [savingPolicy, setSavingPolicy] = useState(false);

  const stats = useMemo(() => getClass1CompletenessStats(), []);

  const refreshAll = async () => {
    try {
      const [pRes, aRes] = await Promise.all([
        fetchClass1Progress(studentId),
        fetchClass1Audit(studentId),
      ]);
      setProgress(pRes.progress);
      if (pRes.lockConfig) setLockConfig(pRes.lockConfig);
      setOverrides(aRes.overrides);
      setAttempts(aRes.attempts);
      setAuditLogs(aRes.auditLogs);
      if (aRes.lockConfig) setLockConfig(aRes.lockConfig);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to refresh governance console.';
      if (/authentication required/i.test(msg)) return;
      setStatusMsg(msg);
    }
  };

  const handleSavePolicy = async (
    patch: Partial<Pick<Class1LockConfig, 'unitLocksEnabled' | 'stepLocksEnabled' | 'masteryPassPercent'>>,
  ) => {
    setSavingPolicy(true);
    setStatusMsg(null);
    try {
      const updated = await updateClass1LockConfig(patch);
      setLockConfig(updated);
      setStatusMsg(
        `Access policy saved: Unit Locks ${updated.unitLocksEnabled ? 'ON' : 'OFF'}, Step Locks ${updated.stepLocksEnabled ? 'ON' : 'OFF'}, Pass ${updated.masteryPassPercent}%.`,
      );
      await refreshAll();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Could not update lock policy.');
    } finally {
      setSavingPolicy(false);
    }
  };

  useEffect(() => {
    void refreshAll();
  }, [studentId]);

  const progressMap = useMemo(() => {
    const m = new Map<string, ChapterProgressRecord>();
    progress.forEach((p) => m.set(p.chapterId, p));
    return m;
  }, [progress]);

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CLASS1_CHAPTERS.filter((ch) => {
      if (subjectFilter !== 'all' && ch.subjectId !== subjectFilter) return false;
      if (onlyMissingMl && ch.hasFullMultilingualVocab) return false;
      if (!q) return true;
      return ch.title.toLowerCase().includes(q) || ch.id.toLowerCase().includes(q);
    });
  }, [search, subjectFilter, onlyMissingMl]);

  const handleOverride = async (chapterId: string, currentlyOverride: boolean) => {
    setBusyChapterId(chapterId);
    setStatusMsg(null);
    try {
      if (currentlyOverride) {
        await revokeClass1Override(studentId, chapterId);
        setStatusMsg('Chapter override revoked.');
      } else {
        await grantClass1Override(studentId, chapterId, `Unlocked for ${studentName} by staff.`);
        setStatusMsg('Chapter unlocked and recorded in audit trail.');
      }
      await refreshAll();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Override failed.');
    } finally {
      setBusyChapterId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            SCERT Class 1 Enterprise Governance &amp; Mastery Console
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {stats.subjects} subjects · {stats.books} books · {stats.units} units · {stats.chapters} first-class chapters · {stats.questions} auto-gradable MCQs · Student: {studentName}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshAll()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-slate-500">Canonical Chapters</div>
          <div className="text-2xl font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
            {stats.chapters}
          </div>
          <div className="text-[11px] text-emerald-700 dark:text-emerald-400">Zero stub collapse</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-slate-500">Chapters Mastered</div>
          <div className="text-2xl font-bold font-mono-num text-emerald-700 dark:text-emerald-400 mt-0.5">
            {progress.filter((p) => p.mastered).length}
          </div>
          <div className="text-[11px] text-slate-500">{attempts.length} graded attempts</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-slate-500">Active Unlock Overrides</div>
          <div className="text-2xl font-bold font-mono-num text-amber-700 dark:text-amber-400 mt-0.5">
            {overrides.length}
          </div>
          <div className="text-[11px] text-slate-500">Audited staff actions</div>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
          <div className="text-slate-500">Converted Open MCQs</div>
          <div className="text-2xl font-bold font-mono-num text-indigo-700 dark:text-indigo-400 mt-0.5">
            {stats.convertedOpenEndedQuestions}
          </div>
          <div className="text-[11px] text-slate-500">Auto-gradable ready</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 w-fit text-xs">
        {([
          { id: 'mastery', label: 'Mastery & Overrides' },
          { id: 'qc', label: 'Curriculum QC (101)' },
          ...(isSuperAdmin ? [{ id: 'schema', label: `Appwrite Schema (${APPWRITE_CLASS1_SCHEMA.length})` }] : []),
          { id: 'audit', label: `Audit Logs (${auditLogs.length})` },
        ] as { id: ConsoleTab; label: string }[]).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
              tab === t.id ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="text-xs font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 rounded-lg px-3 py-2">
          {statusMsg}
        </div>
      )}

      {/* Access Lock Policy — Configurable Strictly by Super Admin */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Unit &amp; Step Access Lock Policy
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Default is open access so students can explore any unit and chapter freely. Super Admin can turn locks on anytime.
            </div>
          </div>
          {!isSuperAdmin && (
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Unit Locks: {lockConfig.unitLocksEnabled ? 'ON' : 'OFF'} · Step Locks: {lockConfig.stepLocksEnabled ? 'ON' : 'OFF'} · Pass: {lockConfig.masteryPassPercent}%
            </div>
          )}
        </div>

        {isSuperAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] p-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">Unit &amp; Chapter Locks</div>
                <div className="text-[11px] text-slate-500">
                  {lockConfig.unitLocksEnabled ? 'Require prior quiz pass' : 'All 43 units open'}
                </div>
              </div>
              <button
                type="button"
                disabled={savingPolicy}
                onClick={() => void handleSavePolicy({ unitLocksEnabled: !lockConfig.unitLocksEnabled })}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                  lockConfig.unitLocksEnabled
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {lockConfig.unitLocksEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] p-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">Sequential Step Locks</div>
                <div className="text-[11px] text-slate-500">
                  {lockConfig.stepLocksEnabled ? 'Finish Step 1→5 in order' : 'All 5 steps open'}
                </div>
              </div>
              <button
                type="button"
                disabled={savingPolicy}
                onClick={() => void handleSavePolicy({ stepLocksEnabled: !lockConfig.stepLocksEnabled })}
                className={`px-3 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                  lockConfig.stepLocksEnabled
                    ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                    : 'border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {lockConfig.stepLocksEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30] p-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">Mastery Pass Score</div>
                <div className="text-[11px] text-slate-500">Used for stars &amp; locks</div>
              </div>
              <select
                value={lockConfig.masteryPassPercent}
                disabled={savingPolicy}
                onChange={(e) => void handleSavePolicy({ masteryPassPercent: Number(e.target.value) })}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-mono-num font-semibold cursor-pointer disabled:opacity-50"
              >
                {[50, 60, 70, 75, 80, 90, 100].map((pct) => (
                  <option key={pct} value={pct}>{pct}%</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {(tab === 'mastery' || tab === 'qc') && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chapter title or ID..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="all">All 5 Subjects</option>
              {CLASS1_SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.chapterCount})</option>
              ))}
            </select>
            {tab === 'qc' && (
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyMissingMl}
                  onChange={(e) => setOnlyMissingMl(e.target.checked)}
                  className="accent-indigo-600"
                />
                Missing Malayalam vocab only ({stats.chaptersMissingMalayalamVocab})
              </label>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Subject</th>
                  <th className="px-3.5 py-2.5 font-semibold">Unit / Chapter</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">
                    {tab === 'mastery' ? 'Steps' : 'Vocab / Qs'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">
                    {tab === 'mastery' ? 'Best %' : 'ML Vocab'}
                  </th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">
                    {tab === 'mastery' ? 'Override Action' : '3D / Tool'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredChapters.slice(0, 40).map((ch) => {
                  const pr = progressMap.get(ch.id);
                  const subj = CLASS1_SUBJECTS.find((s) => s.id === ch.subjectId);
                  const unit = CLASS1_UNITS.find((u) => u.id === ch.unitId);
                  const stepsDone = pr ? ([1, 2, 3, 4, 5] as const).filter((n) => pr.steps[n]).length : 0;
                  return (
                    <tr key={ch.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/30">
                      <td className="px-3.5 py-2.5 font-medium whitespace-nowrap">{subj?.name}</td>
                      <td className="px-3.5 py-2.5">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{ch.title}</div>
                        <div className="text-[11px] text-slate-500">
                          U{unit?.unitNumber} · Ch {ch.chapterNumber} · {ch.id}
                        </div>
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num">
                        {tab === 'mastery' ? `${stepsDone}/5` : `${ch.vocabulary.length}v / ${ch.questionIds.length}q`}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono-num">
                        {tab === 'mastery' ? (
                          <span className={pr?.mastered ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : ''}>
                            {pr?.bestScorePercent || 0}%
                          </span>
                        ) : (
                          <span className={ch.hasFullMultilingualVocab ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                            {ch.hasFullMultilingualVocab ? 'Complete' : 'Partial'}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                        {tab === 'mastery' ? (
                          <button
                            type="button"
                            disabled={busyChapterId === ch.id}
                            onClick={() => void handleOverride(ch.id, Boolean(pr?.overrideActive))}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                              pr?.overrideActive
                                ? 'border-amber-500 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30'
                                : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                            }`}
                          >
                            {pr?.overrideActive ? (
                              <>
                                <Lock className="h-3 w-3" /> Revoke Override
                              </>
                            ) : (
                              <>
                                <LockOpen className="h-3 w-3" /> Unlock Chapter
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-600 dark:text-slate-300">
                            {ch.recommendedToolId} · {ch.recommendedScene3dId}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredChapters.length > 40 && (
            <div className="text-[11px] text-slate-500">
              Showing first 40 of {filteredChapters.length} chapters. Filter by subject or search to narrow down.
            </div>
          )}
        </div>
      )}

      {tab === 'schema' && isSuperAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {APPWRITE_CLASS1_SCHEMA.map((col) => (
            <div key={col.collectionId} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                  <Database className="h-3.5 w-3.5 text-indigo-600" />
                  {col.collectionId}
                </span>
                <span className="text-[10px] uppercase tracking-wide text-slate-500">{col.domain}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300">{col.purpose}</p>
              <div className="text-[11px] font-mono-num text-slate-500">
                Attrs: {col.attributes.join(', ')}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          {auditLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
              <ShieldCheck className="h-6 w-6 text-slate-400" />
              No Class 1 progress or override audit events recorded in this session yet.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Time</th>
                  <th className="px-3.5 py-2.5 font-semibold">Actor</th>
                  <th className="px-3.5 py-2.5 font-semibold">Action</th>
                  <th className="px-3.5 py-2.5 font-semibold">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-3.5 py-2.5 font-mono-num whitespace-nowrap text-slate-500">
                      {new Date(log.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      {log.actorId} · <span className="text-slate-500">{log.actorRole}</span>
                    </td>
                    <td className="px-3.5 py-2.5 font-medium text-indigo-700 dark:text-indigo-400 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-300">{log.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Server-enforced mastery locks &amp; Appwrite normalized collection contracts active for SCERT Kerala Class 1.
      </div>
    </div>
  );
};
