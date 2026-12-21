import React, { useState } from 'react';
import {
  CheckCircle2,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';
import { signIn, signUp } from '../services/authService';
import type { AuthSessionUser, StudentProfile, UserRole } from '../types/edunova';

interface SignInModalProps {
  open: boolean;
  onClose: () => void;
  students: StudentProfile[];
  activeStudentId: string;
  activeRole: UserRole;
  authUser?: AuthSessionUser | null;
  onAuthenticated: (payload: {
    user: AuthSessionUser;
    newStudent?: StudentProfile;
    targetStudentId?: string;
    role?: UserRole;
  }) => void;
  onSignOut: () => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  open,
  onClose,
  students,
  activeStudentId,
  activeRole,
  authUser,
  onAuthenticated,
  onSignOut,
}) => {
  const [tab, setTab] = useState<'profiles' | 'signin' | 'signup'>('profiles');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<number>(1);
  const [board, setBoard] = useState('Kerala State SCERT');
  const [medium, setMedium] = useState('English Medium');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await signIn({ email, password, students });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAuthenticated({
      user: res.user,
      targetStudentId: res.user.studentId || activeStudentId,
      role: 'student',
    });
    onClose();
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await signUp({ name, email, password, grade, board, medium });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAuthenticated({
      user: res.user,
      newStudent: res.newStudent,
      targetStudentId: res.newStudent?.id,
      role: 'student',
    });
    onClose();
  };

  const handleQuickProfile = (stu: StudentProfile, role: UserRole = 'student') => {
    const emailHandle = stu.preferredName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'learner';
    onAuthenticated({
      user: {
        userId: `profile-${stu.id}`,
        name: role === 'student' ? stu.name : role === 'supervisor' ? 'Parent / Supervisor' : 'Curriculum Admin',
        email: `${emailHandle}@edunova.local`,
        role,
        studentId: stu.id,
        provider: 'workspace_profile',
        signedInAt: new Date().toISOString(),
      },
      targetStudentId: stu.id,
      role,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] shadow-2xl overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 id="signin-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
                Sign In to EduNova AI
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Personalizes lessons, books, quizzes, and Play & Learn to your Class
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Active session summary */}
        {authUser && (
          <div className="px-5 py-3 bg-emerald-50/80 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200 min-w-0">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="truncate">
                Signed in as <strong>{authUser.name}</strong> ({authUser.provider === 'appwrite' ? 'Appwrite Account' : 'Classroom Profile'})
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 font-semibold hover:bg-white/60 dark:hover:bg-slate-900 cursor-pointer shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
          {[
            { id: 'profiles', label: 'Class Profiles', icon: Users },
            { id: 'signin', label: 'Email Sign In', icon: LogIn },
            { id: 'signup', label: 'New Student', icon: UserPlus },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id as typeof tab);
                  setError(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-white dark:bg-[#151C30] text-indigo-700 dark:text-indigo-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {tab === 'profiles' && (
            <div className="space-y-3">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Choose a Student Account (shows only that student&apos;s Class &amp; Board content)
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {students.map((stu) => {
                  const isCurrent = stu.id === activeStudentId && activeRole === 'student';
                  return (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => handleQuickProfile(stu, 'student')}
                      className={`w-full text-left flex items-center justify-between gap-3 rounded-xl border p-3 transition-all cursor-pointer ${
                        isCurrent
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                          : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 hover:bg-slate-50 dark:hover:bg-slate-900/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {stu.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Class {stu.grade} · {stu.board} · {stu.medium}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold shrink-0">
                        {isCurrent ? 'Active' : `Enter Class ${stu.grade}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Educator / Admin views:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const stu = students.find((s) => s.id === activeStudentId) || students[0];
                      handleQuickProfile(stu, 'supervisor');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Parent / Supervisor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const stu = students.find((s) => s.id === activeStudentId) || students[0];
                      handleQuickProfile(stu, 'super_admin');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Curriculum Admin
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'signin' && (
            <form onSubmit={handleEmailSignIn} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {busy ? 'Signing In via Appwrite...' : 'Sign In with Appwrite'}
              </button>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Authenticated securely through Appwrite Account sessions.</span>
              </div>
            </form>
          )}

          {tab === 'signup' && (
            <form onSubmit={handleSignUp} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Student Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Meera Nair"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Class / Grade
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  >
                    <option value={1}>Class 1</option>
                    <option value={2}>Class 2</option>
                    <option value={3}>Class 3</option>
                    <option value={6}>Class 6</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Curriculum Board
                  </label>
                  <select
                    value={board}
                    onChange={(e) => setBoard(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  >
                    <option value="Kerala State SCERT">Kerala State SCERT</option>
                    <option value="NCERT / CBSE">NCERT / CBSE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Medium
                  </label>
                  <select
                    value={medium}
                    onChange={(e) => setMedium(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  >
                    <option value="English Medium">English Medium</option>
                    <option value="Malayalam Medium">Malayalam Medium</option>
                    <option value="Hindi Medium">Hindi Medium</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Password (min 8)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
                    className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {busy ? 'Creating Account...' : 'Create Student Account & Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
