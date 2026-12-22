import React, { useEffect, useState } from 'react';
import {
  ASSETS,
  CHAPTERS,
  CURRICULUM_EDITION_NOTICE,
  EDUCATION_BOARDS,
  SCERT_FLAT_CHAPTERS,
  SUBJECTS,
} from '../data/curriculum';
import { ALL_QUESTIONS } from '../data/questions';
import {
  fetchChapterCatalog,
  fetchChapterPack,
  generateAiPracticeQuestions,
  searchBackendCurriculum,
  syncCurriculumToAppwrite,
  type BackendSearchHit,
  type ChapterCatalogEntry,
  type ChapterPackPreview,
} from '../services/apiClient';
import type { HealthReadyStatus, ImportJobRecord, QuestionRecord } from '../types/edunova';
import { updateSupervisorPasscode } from '../services/authService';
import { safeHttpUrl } from '../utils/urlSafety';
import { CheckCircle2, FileUp, Sparkles, Server, AlertCircle, Database, Search, BookOpen, KeyRound } from 'lucide-react';
import { Class1AdminPanel } from './class1/Class1AdminPanel';

interface SuperAdminDashboardProps {
  health: HealthReadyStatus | null;
  importJobs: ImportJobRecord[];
  customQuestions: QuestionRecord[];
  auditLog: { id: string; actor: string; action: string; target: string; timestamp: string }[];
  activeStudentId?: string;
  activeStudentName?: string;
  onApproveImport: (jobId: string, nextStatus: ImportJobRecord['status']) => void;
  onRegisterImport: (job: ImportJobRecord) => void;
  onAddCustomQuestions: (questions: QuestionRecord[]) => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  health,
  importJobs,
  customQuestions,
  auditLog,
  activeStudentId = 'stu-c1',
  activeStudentName = 'Class 1 Student',
  onApproveImport,
  onRegisterImport,
  onAddCustomQuestions,
}) => {
  const [tab, setTab] = useState<'class1' | 'overview' | 'imports' | 'questions' | 'teachers' | 'runtime'>('class1');
  const [newFilename, setNewFilename] = useState('');
  const [newSupPass, setNewSupPass] = useState('');
  const [supPassMsg, setSupPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [supPassBusy, setSupPassBusy] = useState(false);
  const [newBoard, setNewBoard] = useState('Kerala State SCERT');
  const [newUrl, setNewUrl] = useState('https://scert.kerala.gov.in/');
  const [genTopic, setGenTopic] = useState('Making 10 (Class 1)');
  const [genBusy, setGenBusy] = useState(false);
  const [genMsg, setGenMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [qGradeFilter, setQGradeFilter] = useState<'all' | 1 | 2 | 3 | 6>('all');
  const [qSubFilter, setQSubFilter] = useState('all');
  const [mChapterId, setMChapterId] = useState('c1-math-numbers');
  const [mText, setMText] = useState('');
  const [mAnswer, setMAnswer] = useState('');
  const [mExplain, setMExplain] = useState('');
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncMsg, setSyncMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [kbQuery, setKbQuery] = useState('Honeybees');
  const [kbBusy, setKbBusy] = useState(false);
  const [kbHits, setKbHits] = useState<BackendSearchHit[]>([]);
  const [kbError, setKbError] = useState<string | null>(null);
  const [catalogGrade, setCatalogGrade] = useState<1 | 2 | 3 | 6>(1);
  const [catalogItems, setCatalogItems] = useState<ChapterCatalogEntry[]>([]);
  const [catalogTotalKb, setCatalogTotalKb] = useState(0);
  const [selectedPack, setSelectedPack] = useState<ChapterPackPreview | null>(null);
  const [packLoading, setPackLoading] = useState(false);

  useEffect(() => {
    if (tab !== 'runtime') return;
    let active = true;
    fetchChapterCatalog(catalogGrade).then((res) => {
      if (!active || !res.ok) return;
      setCatalogItems(res.chapters);
      setCatalogTotalKb(res.totalKb);
      if (res.chapters.length > 0 && (!selectedPack || selectedPack.chapter.grade !== catalogGrade)) {
        setPackLoading(true);
        fetchChapterPack(res.chapters[0].id).then((pack) => {
          if (!active) return;
          setSelectedPack(pack);
          setPackLoading(false);
        });
      }
    });
    return () => {
      active = false;
    };
  }, [tab, catalogGrade]);

  const handleInspectChapter = async (chapterId: string) => {
    setPackLoading(true);
    const pack = await fetchChapterPack(chapterId);
    setSelectedPack(pack);
    setPackLoading(false);
  };

  const handleSyncAppwrite = async () => {
    setSyncBusy(true);
    setSyncMsg(null);
    const res = await syncCurriculumToAppwrite();
    setSyncBusy(false);
    setSyncMsg({ ok: res.ok, text: res.message });
  };

  const handleSearchKb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbQuery.trim()) return;
    setKbBusy(true);
    setKbError(null);
    const res = await searchBackendCurriculum(kbQuery.trim());
    setKbBusy(false);
    if (!res.ok) {
      setKbError(res.error || 'Search unavailable');
      setKbHits([]);
      return;
    }
    setKbHits(res.results);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFilename.trim()) return;
    onRegisterImport({
      id: `imp-${Date.now()}`,
      filename: newFilename.trim(),
      board: `${newBoard} (Pending Verification)`,
      grade: 6,
      subject: 'Mathematics',
      sourceUrl: safeHttpUrl(newUrl) || 'https://ncert.nic.in/',
      licenseNote: 'Registered in workspace content queue — verify redistribution terms prior to publishing.',
      status: 'Awaiting Review',
      confidence: 0.91,
      pagesCount: 10,
      detectedChapters: ['Pending PDF OCR / Rust extraction worker'],
      extractedSample: 'Queued for chapter-wise structured JSON extraction (apps/api worker).',
      checksum: `sha256:reg-${Math.floor(Math.random() * 99999)}`,
      updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
    setNewFilename('');
  };

  const handleGenerateQuestions = async () => {
    setGenBusy(true);
    setGenMsg(null);
    const res = await generateAiPracticeQuestions({
      subject: 'Mathematics',
      chapter: 'Understanding Fractions',
      topic: genTopic,
      grade: 6,
      difficulty: 'easy',
      count: 2,
    });
    setGenBusy(false);
    if (!res.ok) {
      setGenMsg({ ok: false, text: res.error });
      return;
    }
    const created: QuestionRecord[] = res.questions.map((q, idx) => ({
      id: `q-ai-${Date.now()}-${idx}`,
      sourceType: 'original_generated',
      verificationStatus: 'draft_ai_generated',
      grade: 6,
      subjectId: 'math',
      subject: 'Mathematics',
      chapterId: 'math-fractions',
      chapter: 'Understanding Fractions',
      topic: genTopic,
      questionType: 'single_choice',
      difficulty: 'easy',
      cognitiveLevel: 'understand',
      marks: 1,
      question: q.question,
      options: q.options,
      correctOptionId: q.correctOptionId,
      explanation: q.explanation,
      hint: q.hint,
      commonMistake: 'Reviewing generated items before publishing is recommended.',
      conceptTag: 'equivalence',
    }));
    onAddCustomQuestions(created);
    setGenMsg({ ok: true, text: `Generated ${created.length} draft original questions and added them to the bank.` });
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mText.trim() || !mAnswer.trim()) return;
    const ch = CHAPTERS.find((c) => c.id === mChapterId) || CHAPTERS[0];
    const subj = SUBJECTS.find((s) => s.id === ch.subjectId)?.name || 'General';
    onAddCustomQuestions([
      {
        id: `q-manual-${Date.now()}`,
        sourceType: 'original_authored',
        verificationStatus: 'verified',
        grade: ch.grade,
        subjectId: ch.subjectId,
        subject: subj,
        chapterId: ch.id,
        chapter: ch.title,
        topic: ch.topics[0]?.title || ch.title,
        questionType: 'short_answer',
        difficulty: 'easy',
        cognitiveLevel: 'understand',
        marks: 1,
        question: mText.trim(),
        correctText: mAnswer.trim(),
        explanation: mExplain.trim() || `Expected key idea: ${mAnswer.trim()}`,
        hint: 'Read the question carefully and think of the main concept.',
        commonMistake: 'Skipping key vocabulary.',
        conceptTag: ch.id,
      },
    ]);
    setMText('');
    setMAnswer('');
    setMExplain('');
    setGenMsg({ ok: true, text: 'Manual question added to the active bank.' });
  };

  const allBank = [...customQuestions, ...ALL_QUESTIONS];
  const filteredBank = allBank.filter((q) => {
    const matchG = qGradeFilter === 'all' || q.grade === qGradeFilter;
    const matchS = qSubFilter === 'all' || q.subjectId === qSubFilter;
    return matchG && matchS;
  });
  const totalQuestions = allBank.length;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Super Admin Portal</div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            Platform & EduCore Administration
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{CURRICULUM_EDITION_NOTICE}</p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
          {[
            { id: 'class1', label: 'Class 1 Governance' },
            { id: 'overview', label: 'Overview' },
            { id: 'imports', label: 'Content Import' },
            { id: 'questions', label: 'Question Bank' },
            { id: 'teachers', label: 'Avatar Slots' },
            { id: 'runtime', label: 'Runtime & Audit' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                tab === t.id
                  ? 'bg-white dark:bg-[#151C30] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'class1' && (
        <Class1AdminPanel
          studentId={activeStudentId}
          studentName={activeStudentName}
          isSuperAdmin
        />
      )}

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
              <div className="text-xs text-slate-500">Education Boards</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{EDUCATION_BOARDS.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">NCERT & Kerala SCERT modeled separately</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
              <div className="text-xs text-slate-500">Curriculum & Textbook Chapters</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{CHAPTERS.length} + {SCERT_FLAT_CHAPTERS.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">Study guides + converted SCERT chapters</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
              <div className="text-xs text-slate-500">Question Bank</div>
              <div className="text-2xl font-bold font-mono-num text-indigo-600 dark:text-indigo-400 mt-1">{totalQuestions}</div>
              <div className="text-[11px] text-slate-500 mt-1">{customQuestions.length} AI drafts</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
              <div className="text-xs text-slate-500">Import Queue</div>
              <div className="text-2xl font-bold font-mono-num text-amber-600 dark:text-amber-400 mt-1">
                {importJobs.filter((j) => j.status === 'Awaiting Review').length}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Awaiting review</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EDUCATION_BOARDS.map((b) => (
              <div key={b.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-2">
                <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Academic Year {b.academicYear}</div>
                <div className="text-base font-semibold text-slate-900 dark:text-slate-100">{b.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{b.authority}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'imports' && (
        <div className="space-y-5">
          <form onSubmit={handleRegister} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <FileUp className="h-4 w-4 text-indigo-600" />
              EduCore Source Registration (Authorized Materials Only)
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <input
                type="text"
                value={newFilename}
                onChange={(e) => setNewFilename(e.target.value)}
                placeholder="Document name (e.g. class6_math_ch1.pdf)"
                className="md:col-span-2 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
              <select value={newBoard} onChange={(e) => setNewBoard(e.target.value)} className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                <option value="Kerala State SCERT">Kerala State SCERT</option>
                <option value="NCERT / CBSE">NCERT / CBSE</option>
              </select>
              <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white cursor-pointer">
                Register Source
              </button>
            </div>
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="Official reference portal URL"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </form>

          <div className="space-y-3">
            {importJobs.map((job) => (
              <div key={job.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{job.filename}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {job.board} · Class {job.grade} · {job.subject} · Confidence {(job.confidence * 100).toFixed(0)}% · {job.checksum}
                    </div>
                  </div>
                  <span className={`text-xs font-semibold ${job.status === 'Published' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                    {job.status}
                  </span>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  <strong>Extracted Content:</strong> {job.extractedSample}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>{job.licenseNote}</span>
                  <div className="flex flex-wrap items-center gap-2">
                    {safeHttpUrl(job.sourceUrl) && (
                      <a
                        href={safeHttpUrl(job.sourceUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Open Source
                      </a>
                    )}
                    {job.status !== 'Approved' && job.status !== 'Published' && (
                      <button type="button" onClick={() => onApproveImport(job.id, 'Approved')} className="px-3 py-1.5 rounded-lg border border-indigo-300 text-indigo-700 dark:text-indigo-300 font-medium cursor-pointer">
                        Approve Extraction
                      </button>
                    )}
                    {job.status !== 'Published' && (
                      <button type="button" onClick={() => onApproveImport(job.id, 'Published')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Publish
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'questions' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">Generate Draft Original Questions (Gemini API)</h2>
                <p className="text-xs text-slate-500">Calls server-side `/api/v1/ai/generate-questions` and saves drafts for review.</p>
              </div>
              <div className="flex items-center gap-2">
                <input type="text" value={genTopic} onChange={(e) => setGenTopic(e.target.value)} className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
                <button type="button" disabled={genBusy} onClick={handleGenerateQuestions} className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-indigo-600 text-white disabled:opacity-50 cursor-pointer">
                  <Sparkles className="h-3.5 w-3.5" /> {genBusy ? 'Generating...' : 'Generate 2 Questions'}
                </button>
              </div>
            </div>
            {genMsg && (
              <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg border ${genMsg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200'}`}>
                {genMsg.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                {genMsg.text}
              </div>
            )}
          </div>

          {/* Manual Question Creation Form */}
          <form onSubmit={handleManualAdd} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
            <h2 className="text-sm font-semibold">Add Original Question Manually</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <select value={mChapterId} onChange={(e) => setMChapterId(e.target.value)} className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                {CHAPTERS.map((c) => (
                  <option key={c.id} value={c.id}>Class {c.grade} · {c.title}</option>
                ))}
              </select>
              <input type="text" value={mAnswer} onChange={(e) => setMAnswer(e.target.value)} placeholder="Expected answer / keywords..." className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
              <button type="submit" className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-indigo-600 text-white cursor-pointer">
                Add Question
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input type="text" value={mText} onChange={(e) => setMText(e.target.value)} placeholder="Question prompt..." className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
              <input type="text" value={mExplain} onChange={(e) => setMExplain(e.target.value)} placeholder="Short explanation (optional)..." className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900" />
            </div>
          </form>

          {/* Filter Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 1, 2, 3, 6] as const).map((g) => (
                <button key={String(g)} type="button" onClick={() => setQGradeFilter(g)} className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer ${qGradeFilter === g ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-700'}`}>
                  {g === 'all' ? 'All Classes' : `Class ${g}`}
                </button>
              ))}
            </div>
            <select value={qSubFilter} onChange={(e) => setQSubFilter(e.target.value)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#151C30]">
              <option value="all">All Subjects ({filteredBank.length})</option>
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-x-auto max-h-[520px]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 text-slate-500 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Class</th>
                  <th className="px-4 py-3">Question</th>
                  <th className="px-4 py-3">Chapter</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredBank.map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-3 font-mono-num font-semibold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">Cl {q.grade}</td>
                    <td className="px-4 py-3 text-slate-900 dark:text-slate-100 max-w-md">{q.question}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{q.chapter}</td>
                    <td className="px-4 py-3 font-mono-num">{q.questionType}</td>
                    <td className="px-4 py-3">
                      {q.verificationStatus === 'verified'
                        ? 'Verified'
                        : q.verificationStatus === 'reviewed'
                          ? 'Reviewed'
                          : 'Draft AI'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'teachers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-hidden flex flex-col sm:flex-row">
            <img src={ASSETS.teacherAnanya} alt="Ms. Ananya fallback educator portrait" referrerPolicy="no-referrer" className="sm:w-44 h-56 sm:h-auto object-cover object-top" />
            <div className="p-5 space-y-2 text-xs">
              <div className="text-indigo-600 dark:text-indigo-400 font-medium">Primary Avatar Slot · Active Fallback</div>
              <div className="text-base font-semibold text-slate-900 dark:text-slate-100">Ms. Ananya (en-IN)</div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Original fictional adult Indian female educator portrait fallback. Ready to replace with a licensed rigged GLB/GLTF avatar containing facial morph targets and viseme blend shapes.
              </p>
              <div className="text-slate-500 pt-1">Voice provider: Browser Web Speech API (en-IN fallback) / Google Cloud TTS ready in Rust backend.</div>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-6 flex flex-col justify-center space-y-2 text-xs">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">Secondary Avatar Slot (GLB / Malayalam / Hindi)</div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              In production with Rust backend storage (`STORAGE_PROVIDER=gcs` or local), upload an authorized rigged `.glb` educator model and map skeleton bones, morph targets, and visemes using the documented Teacher Asset Contract.
            </p>
          </div>
        </div>
      )}

      {tab === 'runtime' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Server className="h-4 w-4 text-indigo-600" />
              Honest Service & Architecture Status
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Server Runtime</div>
                <div className="font-mono-num font-semibold mt-0.5">{health?.runtime || 'Checking...'}</div>
              </div>
              <div>
                <div className="text-slate-500">Live Gemini AI Tutor</div>
                <div className={`font-semibold mt-0.5 ${health?.ai_provider === 'gemini_live' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {!health
                    ? 'Checking server connection...'
                    : health.ai_provider === 'gemini_live'
                      ? `Connected (${health.gemini_model})`
                      : 'Not configured (set GEMINI_API_KEY in Settings > Secrets)'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Production Rust Backend</div>
                <div className="font-semibold mt-0.5 text-slate-700 dark:text-slate-300">
                  Source included at <span className="font-mono-num">apps/api/</span> (standalone deploy)
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Database className="h-4 w-4 text-indigo-600" />
                  Chapter-Wise Lightweight Backend (Express · Vercel · Rust/PostgreSQL)
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Zero heavy PDF files stored. Every chapter is served as a compact JSON pack via{' '}
                  <span className="font-mono-num">/api/v1/curriculum/chapter-pack</span> and grounded into Gemini AI Tutor.
                </p>
              </div>
              <button
                type="button"
                disabled={syncBusy}
                onClick={handleSyncAppwrite}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white disabled:opacity-50 cursor-pointer"
              >
                <Database className="h-3.5 w-3.5" />
                {syncBusy ? 'Seeding Chapters...' : 'Seed Chapter Packs to Appwrite'}
              </button>
            </div>

            {health?.curriculum_stats && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-slate-500">Chapters</div>
                  <div className="text-lg font-bold font-mono-num">{health.curriculum_stats.chapters_count}</div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-slate-500">Syllabus Entries</div>
                  <div className="text-lg font-bold font-mono-num">{health.curriculum_stats.syllabus_entries_count}</div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-slate-500">Textbook Chapters</div>
                  <div className="text-lg font-bold font-mono-num text-indigo-600 dark:text-indigo-400">
                    {health.curriculum_stats.extracted_textbook_chapters_count ?? SCERT_FLAT_CHAPTERS.length}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-slate-500">PDF Files Stored</div>
                  <div className="text-lg font-bold font-mono-num text-emerald-600 dark:text-emerald-400">0</div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-slate-500">AI Lessons</div>
                  <div className="text-lg font-bold font-mono-num">{health.curriculum_stats.lessons_count}</div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-slate-500">Questions</div>
                  <div className="text-lg font-bold font-mono-num">{health.curriculum_stats.questions_count}</div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3">
                  <div className="text-slate-500">Flashcards</div>
                  <div className="text-lg font-bold font-mono-num">{health.curriculum_stats.flashcards_count}</div>
                </div>
              </div>
            )}

            {/* Chapter-Wise Pack Explorer */}
            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <BookOpen className="h-3.5 w-3.5 text-indigo-600" />
                  Live Chapter-Wise Pack Inspector ({catalogItems.length} chapters · {catalogTotalKb} KB total)
                </div>
                <div className="flex gap-1">
                  {([1, 2, 3, 6] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setCatalogGrade(g)}
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-md border cursor-pointer ${
                        catalogGrade === g
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Class {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
                <div className="lg:col-span-2 space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {catalogItems.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleInspectChapter(ch.id)}
                      className={`w-full text-left rounded-lg border px-3 py-2 text-xs cursor-pointer transition ${
                        selectedPack?.chapter.id === ch.id
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50'
                      }`}
                    >
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">{ch.title}</div>
                      <div className="text-[11px] text-slate-500 font-mono-num mt-0.5">
                        {ch.subject} · {ch.topicsCount} topics · {ch.questionsCount} Q · {ch.estimatedPackKb} KB
                      </div>
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-3.5 text-xs space-y-2.5 max-h-64 overflow-y-auto">
                  {packLoading && <div className="text-slate-500">Loading chapter pack...</div>}
                  {!packLoading && selectedPack && (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          Class {selectedPack.chapter.grade} · {selectedPack.chapter.title}
                        </div>
                        <span className="font-mono-num text-[11px] text-emerald-700 dark:text-emerald-400">
                          {selectedPack.payload_kb} KB · No PDF binary
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedPack.chapter.overview}</p>
                      <div className="flex flex-wrap gap-3 text-[11px] font-mono-num text-slate-500">
                        <span>{selectedPack.chapter.topics.length} topics</span>
                        <span>{selectedPack.chapter.keyVocabulary.length} vocab terms</span>
                        <span>{selectedPack.lessons.length} lessons</span>
                        <span>{selectedPack.questions.length} questions</span>
                        <span>{selectedPack.flashcards.length} flashcards</span>
                        <span>{selectedPack.syllabus_alignment.length} syllabus links</span>
                      </div>
                      {selectedPack.chapter.keyVocabulary.length > 0 && (
                        <div className="space-y-1">
                          <div className="font-semibold text-[11px] text-slate-700 dark:text-slate-300">Vocabulary (EN / ML / HI)</div>
                          <div className="text-[11px] text-slate-600 dark:text-slate-400">
                            {selectedPack.chapter.keyVocabulary
                              .map((v) => `${v.term}${v.malayalam ? ` (${v.malayalam})` : ''}${v.hindi ? ` (${v.hindi})` : ''}`)
                              .join(' · ')}
                          </div>
                        </div>
                      )}
                      {selectedPack.reference_urls.length > 0 && (
                        <div className="space-y-1">
                          <div className="font-semibold text-[11px] text-slate-700 dark:text-slate-300">Optional External References (URL only)</div>
                          {selectedPack.reference_urls.map((r) => (
                            <a
                              key={r.url}
                              href={r.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-[11px] text-indigo-600 hover:underline truncate"
                            >
                              {r.title}
                            </a>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {syncMsg && (
              <div className={`flex items-start gap-2 text-xs px-3 py-2 rounded-lg border ${syncMsg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200'}`}>
                {syncMsg.ok ? <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /> : <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />}
                <span>{syncMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleSearchKb} className="flex flex-wrap gap-2 pt-1">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={kbQuery}
                  onChange={(e) => setKbQuery(e.target.value)}
                  placeholder="Test live backend search (e.g. Honeybees, Kalipetti, fractions, Malayalam)..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={kbBusy}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-slate-700 text-white cursor-pointer disabled:opacity-50"
              >
                {kbBusy ? 'Searching...' : 'Test Backend Search'}
              </button>
            </form>

            {kbError && <div className="text-xs text-rose-600">{kbError}</div>}
            {kbHits.length > 0 && (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {kbHits.map((hit) => (
                  <div key={`${hit.kind}-${hit.id}`} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{hit.title}</span>
                      <span className="text-[11px] font-mono-num text-indigo-600 dark:text-indigo-400 shrink-0">
                        {hit.kind}{hit.grade ? ` · Cl ${hit.grade}` : ''}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{hit.snippet}</p>
                    {safeHttpUrl(hit.url) && (
                      <a href={safeHttpUrl(hit.url)!} target="_blank" rel="noopener noreferrer" className="text-[11px] text-indigo-600 hover:underline inline-block">
                        Open official Samagra PDF
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Role Access Control — Supervisor Password */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <KeyRound className="h-4 w-4 text-indigo-600" />
              Access Control — Supervisor Passcode
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Set or rotate the server-verified password for Parent / Supervisor access. For persistent production setups, set <code>SUPERVISOR_PASSCODE</code> in server secrets.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setSupPassBusy(true);
                setSupPassMsg(null);
                const r = await updateSupervisorPasscode(newSupPass);
                setSupPassBusy(false);
                if (r.ok) {
                  setSupPassMsg({ ok: true, text: r.message });
                  setNewSupPass('');
                } else {
                  setSupPassMsg({ ok: false, text: r.error });
                }
              }}
              className="flex flex-wrap items-center gap-2"
            >
              <input
                type="password"
                minLength={8}
                required
                value={newSupPass}
                onChange={(e) => setNewSupPass(e.target.value)}
                placeholder="New Supervisor password (min 8 chars)"
                className="flex-1 min-w-[220px] px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={supPassBusy}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                {supPassBusy ? 'Updating...' : 'Save Passcode'}
              </button>
            </form>
            {supPassMsg && (
              <div className={`text-xs font-medium ${supPassMsg.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
                {supPassMsg.text}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-x-auto">
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 text-sm font-semibold">Audit Log</div>
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Timestamp</th>
                  <th className="px-4 py-2.5">Actor</th>
                  <th className="px-4 py-2.5">Action</th>
                  <th className="px-4 py-2.5">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {auditLog.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-4 py-2.5 font-mono-num">{entry.timestamp}</td>
                    <td className="px-4 py-2.5 font-medium">{entry.actor}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{entry.action}</td>
                    <td className="px-4 py-2.5">{entry.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
