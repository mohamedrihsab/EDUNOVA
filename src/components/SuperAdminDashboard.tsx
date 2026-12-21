import React, { useState } from 'react';
import {
  ASSETS,
  CHAPTERS,
  DEMO_CONTENT_NOTICE,
  EDUCATION_BOARDS,
  SUBJECTS,
} from '../data/curriculum';
import { ALL_QUESTIONS } from '../data/questions';
import { generateAiPracticeQuestions } from '../services/apiClient';
import type { HealthReadyStatus, ImportJobRecord, QuestionRecord } from '../types/edunova';
import { CheckCircle2, FileUp, Sparkles, Server, AlertCircle } from 'lucide-react';

interface SuperAdminDashboardProps {
  health: HealthReadyStatus | null;
  importJobs: ImportJobRecord[];
  customQuestions: QuestionRecord[];
  auditLog: { id: string; actor: string; action: string; target: string; timestamp: string }[];
  onApproveImport: (jobId: string, nextStatus: ImportJobRecord['status']) => void;
  onRegisterImport: (job: ImportJobRecord) => void;
  onAddCustomQuestions: (questions: QuestionRecord[]) => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({
  health,
  importJobs,
  customQuestions,
  auditLog,
  onApproveImport,
  onRegisterImport,
  onAddCustomQuestions,
}) => {
  const [tab, setTab] = useState<'overview' | 'imports' | 'questions' | 'teachers' | 'runtime'>('overview');
  const [newFilename, setNewFilename] = useState('');
  const [newBoard, setNewBoard] = useState('Kerala State SCERT');
  const [newUrl, setNewUrl] = useState('https://scert.kerala.gov.in/');
  const [genTopic, setGenTopic] = useState('Equivalent Fractions');
  const [genBusy, setGenBusy] = useState(false);
  const [genMsg, setGenMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFilename.trim()) return;
    onRegisterImport({
      id: `imp-${Date.now()}`,
      filename: newFilename.trim(),
      board: `${newBoard} (Pending Verification)`,
      grade: 6,
      subject: 'Mathematics',
      sourceUrl: newUrl.trim() || 'https://ncert.nic.in/',
      licenseNote: 'Source registered locally in preview — verify redistribution terms prior to publishing.',
      status: 'Awaiting Review',
      confidence: 0.91,
      pagesCount: 10,
      detectedChapters: ['Pending PDF OCR / Rust extraction worker'],
      extractedSample: 'Preview placeholder: actual PDF extraction runs in the EduCore Rust worker pipeline (apps/api).',
      checksum: `sha256:demo-${Math.floor(Math.random() * 99999)}`,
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

  const totalQuestions = ALL_QUESTIONS.length + customQuestions.length;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Super Admin Portal</div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            Platform & EduCore Administration
          </h1>
          <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">{DEMO_CONTENT_NOTICE}</p>
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900">
          {[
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

      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
              <div className="text-xs text-slate-500">Education Boards</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{EDUCATION_BOARDS.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">NCERT & Kerala SCERT modeled separately</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] p-4">
              <div className="text-xs text-slate-500">Demo Chapters</div>
              <div className="text-2xl font-bold font-mono-num mt-1">{CHAPTERS.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">Across {SUBJECTS.length} subjects</div>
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
                  <strong>Extracted Preview:</strong> {job.extractedSample}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>{job.licenseNote}</span>
                  <div className="flex gap-2">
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

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500">
                <tr>
                  <th className="px-4 py-3">Question</th>
                  <th className="px-4 py-3">Chapter</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {[...customQuestions, ...ALL_QUESTIONS.slice(0, 12)].map((q) => (
                  <tr key={q.id}>
                    <td className="px-4 py-3 text-slate-900 dark:text-slate-100 max-w-md">{q.question}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{q.chapter}</td>
                    <td className="px-4 py-3 font-mono-num">{q.questionType}</td>
                    <td className="px-4 py-3">{q.verificationStatus === 'reviewed_demo' ? 'Reviewed demo' : 'Draft AI'}</td>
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
                <div className="text-slate-500">Preview Server Runtime</div>
                <div className="font-mono-num font-semibold mt-0.5">{health?.runtime || 'Checking...'}</div>
              </div>
              <div>
                <div className="text-slate-500">Live Gemini AI Tutor</div>
                <div className={`font-semibold mt-0.5 ${health?.ai_provider === 'gemini_live' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                  {health?.ai_provider === 'gemini_live' ? `Connected (${health.gemini_model})` : 'Unconfigured (add GEMINI_API_KEY)'}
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
