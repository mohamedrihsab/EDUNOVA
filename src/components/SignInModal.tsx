import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  type AuthConfigStatus,
  fetchAuthStatus,
  loginWithRolePassword,
  setupRolePassword,
  signIn,
  signUp,
} from '../services/authService';
import type { AuthSessionUser, StudentProfile, UserRole } from '../types/edunova';

interface SignInModalProps {
  open: boolean;
  required?: boolean;
  onClose: () => void;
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
  required = false,
  onClose,
  activeRole,
  authUser,
  onAuthenticated,
  onSignOut,
}) => {
  const [tab, setTab] = useState<'signin' | 'signup' | 'staff'>('signin');
  const [staffRole, setStaffRole] = useState<'super_admin' | 'supervisor'>('super_admin');
  const [authStatus, setAuthStatus] = useState<AuthConfigStatus | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffConfirm, setStaffConfirm] = useState('');
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<number>(1);
  const [board, setBoard] = useState('Kerala State SCERT');
  const [medium, setMedium] = useState('English Medium');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open && !required) return;
    fetchAuthStatus().then((status) => {
      if (status) setAuthStatus(status);
    });
  }, [open, required]);

  useEffect(() => {
    if (!open || required) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, required, onClose]);

  if (!open && !required) return null;

  const isStaffSetupNeeded =
    staffRole === 'super_admin'
      ? Boolean(authStatus?.needsAdminSetup)
      : Boolean(authStatus?.needsSupervisorSetup);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await signIn({ email, password });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onAuthenticated({
      user: res.user,
      newStudent: res.newStudent,
      targetStudentId: res.newStudent?.id || res.user.studentId,
      role: res.user.role,
    });
    if (!required) onClose();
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
    if (!required) onClose();
  };

  const handleStaffAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isStaffSetupNeeded && staffPassword !== staffConfirm) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    const res = isStaffSetupNeeded
      ? await setupRolePassword({ role: staffRole, password: staffPassword })
      : await loginWithRolePassword({ role: staffRole, password: staffPassword });
    setBusy(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setStaffPassword('');
    setStaffConfirm('');
    fetchAuthStatus().then((status) => {
      if (status) setAuthStatus(status);
    });
    onAuthenticated({
      user: res.user,
      role: res.user.role,
    });
    if (!required) onClose();
  };

  const card = (
    <div className="w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#151C30] shadow-2xl animate-modal-pop">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h2 id="signin-modal-title" className="text-base font-bold text-slate-900 dark:text-slate-100">
              {tab === 'staff'
                ? 'Parent, Teacher & Admin Sign In'
                : required
                  ? 'Welcome to EduNova AI'
                  : 'Your Account'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tab === 'staff'
                ? 'Sign in to view progress, assign tasks, or manage classes.'
                : 'Sign in to continue your lessons and stickers.'}
            </p>
          </div>
        </div>
        {!required && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Active session summary */}
      {authUser && (
        <div className="px-5 py-4 bg-emerald-50/80 dark:bg-emerald-950/40 flex items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2.5 text-emerald-900 dark:text-emerald-200 min-w-0">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div className="min-w-0">
              <div className="truncate font-semibold">{authUser.name}</div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 uppercase tracking-wide font-semibold">
                {activeRole === 'super_admin' ? 'Super Admin' : activeRole === 'supervisor' ? 'Supervisor / Parent' : 'Student'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onSignOut();
              if (!required) onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-[#151C30] text-emerald-800 dark:text-emerald-200 text-xs font-semibold hover:bg-emerald-100/70 dark:hover:bg-slate-900 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      )}

      {/* Tabs (shown only when signed out) */}
      {!authUser && (
        <>
          {tab !== 'staff' && (
            <div className="grid grid-cols-2 gap-1 p-2 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
              {[
                { id: 'signin', label: 'Student Sign In', icon: LogIn },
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
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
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
          )}

          <div className="p-5 space-y-4">
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {tab === 'signin' && (
          <form onSubmit={handleEmailSignIn} className="space-y-3">
            <div>
              <label htmlFor="signin-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email Address
              </label>
              <input
                id="signin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <div>
              <label htmlFor="signin-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <input
                id="signin-password"
                type="password"
                required
                minLength={8}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn-tactile w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Signing In...' : 'Sign In'}
            </button>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>Your progress and stickers stay saved to your class.</span>
            </div>
          </form>
        )}

        {tab === 'signup' && (
          <form onSubmit={handleSignUp} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Student Full Name
                </label>
                <input
                  id="signup-name"
                  type="text"
                  dir="auto"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Meera Nair"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label htmlFor="signup-grade" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Class / Grade
                </label>
                <select
                  id="signup-grade"
                  value={grade}
                  onChange={(e) => setGrade(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value={0}>KG (Kindergarten)</option>
                  <option value={1}>Class 1</option>
                  <option value={2}>Class 2</option>
                  <option value={3}>Class 3</option>
                  <option value={4}>Class 4</option>
                  <option value={6}>Class 6</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="signup-board" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Curriculum Board
                </label>
                <select
                  id="signup-board"
                  value={board}
                  onChange={(e) => setBoard(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="Kerala State SCERT">Kerala State SCERT</option>
                  <option value="NCERT / CBSE">NCERT / CBSE</option>
                </select>
              </div>
              <div>
                <label htmlFor="signup-medium" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Medium
                </label>
                <select
                  id="signup-medium"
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
                <label htmlFor="signup-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label htmlFor="signup-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Password (min 8)
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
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
              className="btn-tactile w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Creating Account...' : 'Create Student Account'}
            </button>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Creates a student account for your selected class and board.
            </p>
          </form>
        )}

        {tab === 'staff' && (
          <form onSubmit={handleStaffAuth} className="space-y-3">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setError(null);
              }}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              ← Back to student sign in
            </button>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Staff role">
              <button
                type="button"
                aria-pressed={staffRole === 'super_admin'}
                onClick={() => {
                  setStaffRole('super_admin');
                  setError(null);
                  setStaffPassword('');
                  setStaffConfirm('');
                }}
                className={`min-h-[40px] py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                  staffRole === 'super_admin'
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                Platform Admin
              </button>
              <button
                type="button"
                aria-pressed={staffRole === 'supervisor'}
                onClick={() => {
                  setStaffRole('supervisor');
                  setError(null);
                  setStaffPassword('');
                  setStaffConfirm('');
                }}
                className={`min-h-[40px] py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                  staffRole === 'supervisor'
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                Parent / Supervisor
              </button>
            </div>

            {isStaffSetupNeeded && (
              <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200">
                <strong>First-run setup:</strong> No {staffRole === 'super_admin' ? 'Admin' : 'Supervisor'} password is set yet. Choose a strong password (8+ characters) to claim this role and lock setup.
              </div>
            )}

            <div>
              <label htmlFor="staff-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {isStaffSetupNeeded
                  ? `Set ${staffRole === 'super_admin' ? 'Admin' : 'Supervisor'} Password`
                  : `${staffRole === 'super_admin' ? 'Admin' : 'Supervisor'} Password`}
              </label>
              <input
                id="staff-password"
                type="password"
                required
                minLength={isStaffSetupNeeded ? 8 : 1}
                autoComplete={isStaffSetupNeeded ? 'new-password' : 'current-password'}
                value={staffPassword}
                onChange={(e) => setStaffPassword(e.target.value)}
                placeholder={isStaffSetupNeeded ? 'Create strong password (min 8 chars)' : 'Enter password'}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </div>

            {isStaffSetupNeeded && (
              <div>
                <label htmlFor="staff-confirm" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Confirm Password
                </label>
                <input
                  id="staff-confirm"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={staffConfirm}
                  onChange={(e) => setStaffConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-tactile w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
            >
              <Lock className="h-4 w-4" />
              {busy
                ? 'Verifying...'
                : isStaffSetupNeeded
                  ? `Claim ${staffRole === 'super_admin' ? 'Admin' : 'Supervisor'} Access`
                  : `Sign In as ${staffRole === 'super_admin' ? 'Admin' : 'Supervisor'}`}
            </button>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Passwords are verified server-side with salted hashing. For production, set <code>ADMIN_PASSCODE</code> and <code>SUPERVISOR_PASSCODE</code> in server secrets.
            </p>
            </form>
          )}
          </div>

          {tab !== 'staff' && (
            <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 text-center">
              <button
                type="button"
                onClick={() => {
                  setTab('staff');
                  setError(null);
                }}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
              >
                <KeyRound className="h-3 w-3" />
                Parent, teacher, or admin sign in
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (required) {
    return (
      <div className="min-h-dvh bg-[#F7F9FC] dark:bg-[#0B1020] flex flex-col items-center justify-center p-4 py-8 overflow-y-auto">
        <div className="mb-5 text-center space-y-1">
          <div className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            EduNova AI
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Interactive learning for KG, Classes 1–4 &amp; 6
          </p>
        </div>
        {card}
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
    >
      {card}
    </div>
  );
};
