import { useEffect, useState } from 'react';
import {
  Home,
  BookOpen,
  GraduationCap,
  Box,
  Calculator,
  ClipboardCheck,
  RefreshCw,
  FileText,
  BarChart3,
  Award,
  Settings,
  Users,
  Shield,
  Menu,
  X,
  Sun,
  Moon,
  LogIn,
  LogOut,
  UserCheck,
  Cpu,
} from 'lucide-react';
import { ASSETS, CHAPTERS } from './data/curriculum';
import { LESSONS } from './data/lessons';
import { getClass1LessonIdForChapter } from './data/class1LessonAdapter';
import {
  createInitialState,
  fetchHealthReady,
  loadState,
  saveState,
  updateConceptMasteryList,
} from './services/apiClient';
import {
  isAppwriteConfigured,
  loadWorkspaceFromAppwrite,
  saveWorkspaceToAppwrite,
} from './services/appwriteClient';
import { restoreCurrentAuthSession, signOut } from './services/authService';
import { pingAppwriteOnce } from './lib/appwrite';
import { ClassroomView } from './components/ClassroomView';
import { InteractiveStudioView } from './components/InteractiveStudioView';
import { Lab3DView } from './components/Lab3DView';
import { AssessmentView } from './components/AssessmentView';
import { RevisionFlashcardsView } from './components/RevisionFlashcardsView';
import { EnginesLabView, type EngineTab } from './components/EnginesLabView';
import { SignInModal } from './components/SignInModal';
import { GlobalAudioDock } from './components/GlobalAudioDock';
import {
  AchievementsView,
  NotesView,
  ProgressView,
  SettingsView,
  StudentHomeView,
  SubjectsView,
} from './components/StudentViews';
import { SupervisorDashboard } from './components/SupervisorDashboard';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { Class1JourneyView } from './components/class1/Class1JourneyView';
import { Class1StickerAndAwardsDrawer } from './components/class1/Class1StickerAndAwardsDrawer';
import { StorybookKidsShell } from './components/kids/StorybookKidsShell';
import { KgWorldShell } from './components/kg/KgWorldShell';
import { AdminClassSwitcher } from './components/AdminClassSwitcher';
import type {
  AssessmentAttempt,
  AuthSessionUser,
  FlashcardRecord,
  HealthReadyStatus,
  ImportJobRecord,
  LabSceneType,
  LearningPlanTask,
  PersistedEduNovaState,
  QuestionRecord,
  RouteView,
  StudentProfile,
  StudioToolType,
  UserRole,
} from './types/edunova';

const THEME_CLASS: Record<string, string> = {
  indigo: '',
  ocean: 'theme-ocean',
  forest: 'theme-forest',
  space: 'theme-space',
  amber: 'theme-amber',
  minimal: 'theme-minimal',
};

const ROLE_RANK: Record<UserRole, number> = {
  student: 1,
  supervisor: 2,
  super_admin: 3,
};

function getWorkspaceKey(user: AuthSessionUser | null | undefined): string {
  if (!user) return 'default_family';
  if (user.role === 'student') {
    return `usr_${user.userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 28)}`;
  }
  return 'default_family';
}

export default function App() {
  const [state, setState] = useState<PersistedEduNovaState>(() => loadState());
  const initialStu =
    state.students.find((s) => s.id === state.activeStudentId) || state.students[0];
  const [activeView, setActiveView] = useState<RouteView>('home');
  const [activeLessonId, setActiveLessonId] = useState(
    () => LESSONS.find((l) => l.grade === initialStu.grade)?.lessonId || 'lesson-math-fractions-001',
  );
  const [activeAssessmentChapterId, setActiveAssessmentChapterId] = useState(
    () => CHAPTERS.find((c) => c.grade === initialStu.grade)?.id || 'math-fractions',
  );
  const [activeLabScene, setActiveLabScene] = useState<LabSceneType>(
    initialStu.grade === 1 ? 'abacus3d' : initialStu.grade <= 3 ? 'water_cycle' : 'solar',
  );
  const [activeStudioTool, setActiveStudioTool] = useState<StudioToolType>(
    initialStu.grade === 1 ? 'numbers' : initialStu.grade <= 3 ? 'play' : 'fractions',
  );
  const [activeStudioChapterId, setActiveStudioChapterId] = useState<string | undefined>(
    () => CHAPTERS.find((c) => c.grade === initialStu.grade)?.id,
  );
  const [enginesInitialTab, setEnginesInitialTab] = useState<EngineTab>('solver');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileNavOpen]);
  const [signInOpen, setSignInOpen] = useState(false);
  const [class1DrawerOpen, setClass1DrawerOpen] = useState(false);
  const [class1Summary, setClass1Summary] = useState({ totalStars: 0, masteredCount: 0 });
  const [class1RewardsTick, setClass1RewardsTick] = useState(0);
  const [authChecked, setAuthChecked] = useState(false);
  const [health, setHealth] = useState<HealthReadyStatus | null>(null);
  const [appwriteReady, setAppwriteReady] = useState(false);

  const syncDefaultsForStudent = (stu: StudentProfile) => {
    const gradeLesson = LESSONS.find((l) => l.grade === stu.grade);
    const gradeChapter = CHAPTERS.find((c) => c.grade === stu.grade);
    if (gradeLesson) setActiveLessonId(gradeLesson.lessonId);
    if (gradeChapter) {
      setActiveAssessmentChapterId(gradeChapter.id);
      setActiveStudioChapterId(gradeChapter.id);
    }
    setActiveStudioTool(stu.grade === 1 ? 'numbers' : stu.grade <= 3 ? 'play' : 'fractions');
    setActiveLabScene(stu.grade === 1 ? 'abacus3d' : stu.grade <= 3 ? 'water_cycle' : 'solar');
  };

  // Confirm Appwrite SDK connectivity & restore verified Appwrite JWT session once on startup
  useEffect(() => {
    void pingAppwriteOnce();
    restoreCurrentAuthSession()
      .then((user) => {
        if (user) {
          setState((prev) => {
            const matchedId =
              user.studentId && prev.students.some((s) => s.id === user.studentId)
                ? user.studentId
                : prev.activeStudentId;
            return {
              ...prev,
              activeRole: user.role,
              activeStudentId: user.role === 'student' && user.studentId ? matchedId : prev.activeStudentId,
              authUser: user,
            };
          });
          if (user.role === 'supervisor') setActiveView('supervisor_overview');
          else if (user.role === 'super_admin') setActiveView('admin_overview');
          else setActiveView('home');
        }
      })
      .finally(() => setAuthChecked(true));
  }, []);

  // Return cleanly to Sign In whenever a server API reports an expired or invalidated session token
  useEffect(() => {
    const onExpired = () => {
      setAppwriteReady(false);
      setState((prev) => ({ ...prev, authUser: null, activeRole: 'student' }));
      setSignInOpen(true);
    };
    window.addEventListener('edunova:auth-expired', onExpired);
    return () => window.removeEventListener('edunova:auth-expired', onExpired);
  }, []);

  // Load workspace from Appwrite Cloud only after authenticated with a verified Bearer token
  useEffect(() => {
    if (!state.authUser || !isAppwriteConfigured()) return;
    const key = getWorkspaceKey(state.authUser);
    loadWorkspaceFromAppwrite(key).then((remote) => {
      if (remote) {
        setState((prev) => ({
          ...prev,
          ...remote,
          // Always preserve server-verified authUser and role
          activeRole: prev.activeRole,
          authUser: prev.authUser,
          activeStudentId:
            prev.authUser?.role === 'student' && prev.authUser.studentId
              ? prev.authUser.studentId
              : remote.activeStudentId || prev.activeStudentId,
        }));
      }
      setAppwriteReady(true);
    });
  }, [state.authUser]);

  // Save non-sensitive preferences locally; debounce sync to user-scoped Appwrite workspace when signed in
  useEffect(() => {
    saveState(state);
    if (!appwriteReady || !state.authUser || !isAppwriteConfigured()) return;
    const key = getWorkspaceKey(state.authUser);
    const timer = window.setTimeout(() => {
      void saveWorkspaceToAppwrite(key, state);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [state, appwriteReady]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.settings.darkMode);
  }, [state.settings.darkMode]);

  useEffect(() => {
    fetchHealthReady().then(setHealth);
  }, [state.authUser]);

  const maxAllowedRole: UserRole = state.authUser?.role || 'student';
  const canAccessSupervisor = ROLE_RANK[maxAllowedRole] >= ROLE_RANK.supervisor;
  const canAccessAdmin = ROLE_RANK[maxAllowedRole] >= ROLE_RANK.super_admin;
  const canSwitchGrade = maxAllowedRole !== 'student';

  const activeStudent =
    (state.authUser?.role === 'student' && state.authUser.studentId
      ? state.students.find((s) => s.id === state.authUser?.studentId)
      : undefined) ||
    state.students.find((s) => s.id === state.activeStudentId) ||
    state.students[0];
  const studentCompletedLessons = state.completedLessons[activeStudent.id] || [];
  const studentCompletedPlay = state.completedPlayChapters?.[activeStudent.id] || [];
  const studentExploredChapters = state.exploredChapters[activeStudent.id] || [];
  const studentMastery = state.mastery[activeStudent.id] || [];
  const studentStudyData = state.studyMinutesByDay[activeStudent.id] || [];

  const handleRoleSwitch = (role: UserRole) => {
    // Enforce server-verified role ceiling — never allow escalating above signed-in role
    if (!state.authUser || ROLE_RANK[role] > ROLE_RANK[state.authUser.role]) {
      setSignInOpen(true);
      return;
    }
    setState((prev) => ({ ...prev, activeRole: role }));
    if (role === 'student') setActiveView('home');
    else if (role === 'supervisor') setActiveView('supervisor_overview');
    else setActiveView('admin_overview');
    setClass1DrawerOpen(false);
    setMobileNavOpen(false);
  };

  const handleSwitchStudent = (studentId: string) => {
    // Only Supervisor or Super Admin can switch between student profiles
    if (!canSwitchGrade) return;
    const target = state.students.find((s) => s.id === studentId);
    setState((prev) => ({ ...prev, activeStudentId: studentId }));
    setClass1DrawerOpen(false);
    if (target) syncDefaultsForStudent(target);
  };

  const handleAuthenticated = (payload: {
    user: AuthSessionUser;
    newStudent?: StudentProfile;
    targetStudentId?: string;
    role?: UserRole;
  }) => {
    const nextRole = payload.user.role;
    const nextStu =
      payload.newStudent ||
      state.students.find((s) => s.id === payload.targetStudentId) ||
      activeStudent;

    setState((prev) => {
      const hasNew = Boolean(payload.newStudent);
      const addedId = payload.newStudent?.id || nextStu.id;
      return {
        ...prev,
        activeRole: nextRole,
        activeStudentId: addedId,
        authUser: payload.user,
        students: hasNew && payload.newStudent ? [...prev.students, payload.newStudent] : prev.students,
        completedLessons: hasNew ? { ...prev.completedLessons, [addedId]: [] } : prev.completedLessons,
        completedPlayChapters: hasNew
          ? { ...(prev.completedPlayChapters || {}), [addedId]: [] }
          : prev.completedPlayChapters,
        exploredChapters: hasNew ? { ...prev.exploredChapters, [addedId]: [] } : prev.exploredChapters,
        mastery: hasNew ? { ...prev.mastery, [addedId]: [] } : prev.mastery,
        studyMinutesByDay: hasNew
          ? {
              ...prev.studyMinutesByDay,
              [addedId]: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
                day,
                math: 0,
                science: 0,
                languages: 0,
                social: 0,
              })),
            }
          : prev.studyMinutesByDay,
        auditLog: [
          {
            id: `log-${Date.now()}`,
            actor: payload.user.name,
            action: `Signed in (${payload.user.provider})`,
            target: nextRole === 'student' ? `Class ${nextStu.grade} · ${nextStu.preferredName}` : nextRole,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          },
          ...prev.auditLog.slice(0, 20),
        ],
      };
    });
    syncDefaultsForStudent(nextStu);
    if (nextRole === 'student') setActiveView('home');
    else if (nextRole === 'supervisor') setActiveView('supervisor_overview');
    else setActiveView('admin_overview');
  };

  const handleSignOut = () => {
    const prevActor = state.authUser?.name || activeStudent.name;
    void signOut(state.authUser?.provider);
    setAppwriteReady(false);
    setClass1DrawerOpen(false);
    setActiveView('home');
    setState((prev) => ({
      ...prev,
      activeRole: 'student',
      authUser: null,
      auditLog: [
        {
          id: `log-${Date.now()}`,
          actor: prevActor,
          action: 'Signed out of account session',
          target: 'Auth Session',
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.auditLog.slice(0, 20),
      ],
    }));
  };

  const handleNavigate = (
    view: RouteView,
    payload?: {
      chapterId?: string;
      lessonId?: string;
      sceneId?: LabSceneType;
      toolId?: StudioToolType;
      engineTab?: EngineTab;
    },
  ) => {
    if (view === 'achievements' && activeStudent.grade === 1 && state.activeRole === 'student') {
      setClass1DrawerOpen(true);
      setMobileNavOpen(false);
      return;
    }
    if (payload?.lessonId) setActiveLessonId(payload.lessonId);
    if (payload?.chapterId) {
      setActiveAssessmentChapterId(payload.chapterId);
      setActiveStudioChapterId(payload.chapterId);
    }
    if (payload?.sceneId) setActiveLabScene(payload.sceneId);
    if (payload?.toolId) setActiveStudioTool(payload.toolId);
    if (payload?.engineTab) setEnginesInitialTab(payload.engineTab);
    setActiveView(view);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompletePlayChapter = (chapterId: string) => {
    setState((prev) => {
      const prevMap = prev.completedPlayChapters || {};
      const existing = prevMap[prev.activeStudentId] || [];
      if (existing.includes(chapterId)) return prev;
      return {
        ...prev,
        completedPlayChapters: {
          ...prevMap,
          [prev.activeStudentId]: [...existing, chapterId],
        },
        students: prev.students.map((s) =>
          s.id === prev.activeStudentId ? { ...s, points: s.points + 30 } : s,
        ),
      };
    });
  };

  const handleExploreChapter = (chapterId: string) => {
    setState((prev) => {
      const existing = prev.exploredChapters[prev.activeStudentId] || [];
      if (existing.includes(chapterId)) return prev;
      return {
        ...prev,
        exploredChapters: {
          ...prev.exploredChapters,
          [prev.activeStudentId]: [...existing, chapterId],
        },
      };
    });
  };

  const handleCompleteLesson = (lessonId: string) => {
    setState((prev) => {
      const existing = prev.completedLessons[prev.activeStudentId] || [];
      if (existing.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessons: {
          ...prev.completedLessons,
          [prev.activeStudentId]: [...existing, lessonId],
        },
        students: prev.students.map((s) =>
          s.id === prev.activeStudentId ? { ...s, points: s.points + 50 } : s,
        ),
        auditLog: [
          {
            id: `log-${Date.now()}`,
            actor: activeStudent.name,
            action: 'Completed interactive classroom lesson',
            target: lessonId,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          },
          ...prev.auditLog.slice(0, 20),
        ],
      };
    });
  };

  const handleSubmitAttempt = (attempt: AssessmentAttempt, questionMeta: QuestionRecord[]) => {
    setState((prev) => {
      const updates = attempt.results.map((r) => {
        const meta = questionMeta.find((q) => q.id === r.questionId);
        return {
          conceptTag: r.conceptTag,
          subjectId: meta?.subjectId || 'math',
          subject: meta?.subject || attempt.subjectName,
          chapterId: attempt.chapterId,
          isCorrect: r.isCorrect,
        };
      });
      const updatedMastery = updateConceptMasteryList(prev.mastery[attempt.studentId] || [], updates);
      return {
        ...prev,
        attempts: [attempt, ...prev.attempts],
        mastery: { ...prev.mastery, [attempt.studentId]: updatedMastery },
        students: prev.students.map((s) =>
          s.id === attempt.studentId ? { ...s, points: s.points + attempt.score * 20 } : s,
        ),
        auditLog: [
          {
            id: `log-${Date.now()}`,
            actor: activeStudent.name,
            action: `Submitted assessment (${attempt.score}/${attempt.totalMarks})`,
            target: attempt.chapterTitle,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
          },
          ...prev.auditLog.slice(0, 20),
        ],
      };
    });
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      planTasks: prev.planTasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const handleAddTask = (task: Omit<LearningPlanTask, 'id' | 'completed'>) => {
    setState((prev) => ({
      ...prev,
      planTasks: [{ ...task, id: `task-${Date.now()}`, completed: false }, ...prev.planTasks],
      auditLog: [
        {
          id: `log-${Date.now()}`,
          actor: 'Supervisor',
          action: `Assigned task: ${task.title}`,
          target: task.studentId,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.auditLog.slice(0, 20),
      ],
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => {
      const removed = prev.planTasks.find((t) => t.id === taskId);
      return {
        ...prev,
        planTasks: prev.planTasks.filter((t) => t.id !== taskId),
        auditLog: removed
          ? [
              {
                id: `log-${Date.now()}`,
                actor: 'Supervisor',
                action: `Removed task: ${removed.title}`,
                target: removed.studentId,
                timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
              },
              ...prev.auditLog.slice(0, 20),
            ]
          : prev.auditLog,
      };
    });
  };

  const handleUpdateStudentSafety = (studentId: string, patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
    }));
  };

  const handleRateCard = (cardId: string, intervalDays: number) => {
    const nextDate = new Date(Date.now() + intervalDays * 86400000).toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      flashcardsReviewed: (prev.flashcardsReviewed || 0) + 1,
      flashcards: prev.flashcards.map((c) =>
        c.id === cardId
          ? { ...c, intervalDays, nextReviewDate: nextDate, reviewsCount: c.reviewsCount + 1 }
          : c,
      ),
    }));
  };

  const handleAddCard = (
    card: Omit<FlashcardRecord, 'id' | 'intervalDays' | 'ease' | 'nextReviewDate' | 'reviewsCount'>,
  ) => {
    setState((prev) => ({
      ...prev,
      flashcards: [
        {
          ...card,
          id: `fc-user-${Date.now()}`,
          intervalDays: 1,
          ease: 2.5,
          nextReviewDate: new Date().toISOString().slice(0, 10),
          reviewsCount: 0,
        },
        ...prev.flashcards,
      ],
    }));
  };

  const handleSceneExplored = (sceneId: LabSceneType) => {
    setState((prev) => {
      const existing = prev.exploredLabScenes || [];
      if (existing.includes(sceneId)) return prev;
      return { ...prev, exploredLabScenes: [...existing, sceneId] };
    });
  };

  const handleSolveChallenge = (challengeId: string) => {
    setState((prev) => {
      const existing = prev.solvedStudioChallenges || [];
      if (existing.includes(challengeId)) return prev;
      return {
        ...prev,
        solvedStudioChallenges: [...existing, challengeId],
        students: prev.students.map((s) =>
          s.id === prev.activeStudentId ? { ...s, points: s.points + 25 } : s,
        ),
      };
    });
  };

  const handleAddStudent = (profile: Omit<StudentProfile, 'id' | 'avatarUrl' | 'points'>) => {
    const id = `stu-${Date.now()}`;
    const newStudent: StudentProfile = { ...profile, id, avatarUrl: '', points: 0 };
    setState((prev) => ({
      ...prev,
      students: [...prev.students, newStudent],
      activeStudentId: id,
      completedLessons: { ...prev.completedLessons, [id]: [] },
      exploredChapters: { ...prev.exploredChapters, [id]: [] },
      mastery: { ...prev.mastery, [id]: [] },
      studyMinutesByDay: {
        ...prev.studyMinutesByDay,
        [id]: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
          day,
          math: 0,
          science: 0,
          languages: 0,
          social: 0,
        })),
      },
    }));
  };

  const handleAddNote = (
    title: string,
    content: string,
    chapterId: string,
    chapterTitle: string,
    subject: string,
  ) => {
    setState((prev) => ({
      ...prev,
      notes: [
        {
          id: `note-${Date.now()}`,
          chapterId,
          chapterTitle,
          subject,
          title,
          content,
          updatedAt: new Date().toISOString().slice(0, 10),
          bookmarked: false,
        },
        ...prev.notes,
      ],
    }));
  };

  const handleApproveImport = (jobId: string, nextStatus: ImportJobRecord['status']) => {
    setState((prev) => ({
      ...prev,
      importJobs: prev.importJobs.map((j) =>
        j.id === jobId ? { ...j, status: nextStatus, updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' ') } : j,
      ),
      auditLog: [
        {
          id: `log-${Date.now()}`,
          actor: 'Super Admin',
          action: `Changed import job status to ${nextStatus}`,
          target: jobId,
          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        },
        ...prev.auditLog.slice(0, 20),
      ],
    }));
  };

  const isClass1Student = activeStudent.grade === 1;
  const studentNavGroups: { label: string; items: { id: RouteView; label: string; icon: typeof Home }[] }[] = isClass1Student
    ? [
        {
          label: 'Learn',
          items: [
            { id: 'home', label: 'My Journey', icon: BookOpen },
            { id: 'classroom', label: 'AI Classroom', icon: GraduationCap },
            { id: 'playground', label: 'Play Studio', icon: Calculator },
            { id: 'engines', label: 'Engines Lab', icon: Cpu },
            { id: 'lab3d', label: '3D Lab', icon: Box },
          ],
        },
        {
          label: 'My Space',
          items: [
            { id: 'notes', label: 'My Notes', icon: FileText },
            { id: 'achievements', label: 'Stickers & Awards', icon: Award },
            { id: 'settings', label: 'Settings', icon: Settings },
          ],
        },
      ]
    : [
        {
          label: 'Learn',
          items: [
            { id: 'home', label: 'Home', icon: Home },
            { id: 'subjects', label: 'Subjects', icon: BookOpen },
            { id: 'classroom', label: 'AI Classroom', icon: GraduationCap },
            { id: 'playground', label: 'Interactive Studio', icon: Calculator },
            { id: 'engines', label: 'Engines Lab', icon: Cpu },
            { id: 'lab3d', label: '3D Lab', icon: Box },
          ],
        },
        {
          label: 'Practice',
          items: [
            { id: 'assessments', label: 'Assessments', icon: ClipboardCheck },
            { id: 'revision', label: 'Revision', icon: RefreshCw },
            { id: 'progress', label: 'Progress', icon: BarChart3 },
          ],
        },
        {
          label: 'Library',
          items: [
            { id: 'notes', label: 'My Notes', icon: FileText },
            { id: 'achievements', label: 'Achievements', icon: Award },
            { id: 'settings', label: 'Settings', icon: Settings },
          ],
        },
      ];

  const hasHighScore = state.attempts.some(
    (a) => a.studentId === activeStudent.id && a.percentage >= 80,
  );

  if (!authChecked) {
    return (
      <div className="min-h-dvh bg-[#F7F9FC] dark:bg-[#0B1020] flex items-center justify-center p-4">
        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Checking session access...
        </div>
      </div>
    );
  }

  // Enforce strict authentication gate before showing any student, supervisor, or admin workspace
  if (!state.authUser) {
    return (
      <div
        className={`min-h-dvh bg-[#F7F9FC] dark:bg-[#0B1020] text-[#172033] dark:text-[#F8FAFC] ${
          THEME_CLASS[state.settings.theme] || ''
        }`}
      >
        <SignInModal
          open
          required
          onClose={() => undefined}
          activeRole="student"
          authUser={null}
          onAuthenticated={handleAuthenticated}
          onSignOut={handleSignOut}
        />
      </div>
    );
  }

  // Syllabus-free Kindergarten (KG) Playroom World for ages 3–5
  if (state.activeRole === 'student' && activeStudent.grade === 0) {
    return (
      <div
        className={`min-h-dvh ${
          THEME_CLASS[state.settings.theme] || ''
        } ${state.settings.fontSize === 'large' ? 'text-[17px]' : ''}`}
      >
        <KgWorldShell
          student={activeStudent}
          students={state.students}
          onSelectStudent={(id) => {
            const target = state.students.find((s) => s.id === id);
            if (!target) return;
            syncDefaultsForStudent(target);
            setState((prev) => ({ ...prev, activeStudentId: id }));
          }}
          onEarnStars={(count) => {
            setState((prev) => ({
              ...prev,
              students: prev.students.map((s) =>
                s.id === activeStudent.id
                  ? { ...s, points: s.points + count * 15 }
                  : s,
              ),
            }));
          }}
          darkMode={state.settings.darkMode}
          onToggleDarkMode={() =>
            setState((prev) => ({
              ...prev,
              settings: { ...prev.settings, darkMode: !prev.settings.darkMode },
            }))
          }
          isSignedIn={Boolean(state.authUser)}
          onSwitchRole={handleRoleSwitch}
          onOpenSignIn={() => setSignInOpen(true)}
          onSignOut={handleSignOut}
        />
        <SignInModal
          open={signInOpen}
          onClose={() => setSignInOpen(false)}
          activeRole={state.activeRole}
          authUser={state.authUser}
          onAuthenticated={handleAuthenticated}
          onSignOut={handleSignOut}
        />
        {canAccessAdmin && (
          <AdminClassSwitcher
            students={state.students}
            activeStudentId={activeStudent.id}
            activeRole={state.activeRole}
            onSelectClassStudent={(id) => {
              const target = state.students.find((s) => s.id === id);
              if (target) syncDefaultsForStudent(target);
              setState((prev) => ({ ...prev, activeStudentId: id, activeRole: 'student' }));
              setActiveView('home');
            }}
            onBackToAdmin={() => handleRoleSwitch('super_admin')}
          />
        )}
      </div>
    );
  }

  // Bright unified Storybook World for ALL young learners (Classes 1–4)
  if (state.activeRole === 'student' && activeStudent.grade <= 4) {
    return (
      <div
        className={`min-h-dvh ${
          THEME_CLASS[state.settings.theme] || ''
        } ${state.settings.fontSize === 'large' ? 'text-[17px]' : ''}`}
      >
        <StorybookKidsShell
          student={activeStudent}
          students={state.students}
          onSelectStudent={(id) => {
            const target = state.students.find((s) => s.id === id);
            if (!target) return;
            syncDefaultsForStudent(target);
            setState((prev) => ({ ...prev, activeStudentId: id }));
          }}
          completedPlayChapters={studentCompletedPlay}
          onCompletePlayChapter={handleCompletePlayChapter}
          darkMode={state.settings.darkMode}
          onToggleDarkMode={() =>
            setState((prev) => ({
              ...prev,
              settings: { ...prev.settings, darkMode: !prev.settings.darkMode },
            }))
          }
          isSignedIn={Boolean(state.authUser)}
          isStaff={canAccessSupervisor}
          onSwitchRole={handleRoleSwitch}
          onOpenSignIn={() => setSignInOpen(true)}
          onSignOut={handleSignOut}
          onOpenLabSceneInParent={(sceneId) => setActiveLabScene(sceneId)}
          onRecordPrimaryQuizDone={(ch, scorePct) => {
            setState((prev) => ({
              ...prev,
              students: prev.students.map((s) =>
                s.id === activeStudent.id
                  ? { ...s, points: s.points + (scorePct >= 70 ? 50 : 20) }
                  : s,
              ),
              attempts: [
                {
                  id: `att-kid-${Date.now()}`,
                  studentId: activeStudent.id,
                  chapterId: ch.id,
                  chapterTitle: ch.title,
                  subjectName: ch.subjectLabel,
                  submittedAt: new Date().toISOString(),
                  score: Math.round((scorePct / 100) * Math.max(1, ch.questions.length)),
                  totalMarks: Math.max(1, ch.questions.length),
                  percentage: scorePct,
                  durationSeconds: 90,
                  responses: {},
                  results: [],
                },
                ...prev.attempts,
              ],
            }));
          }}
          renderGrownUpTool={(tool) => {
            if (tool === 'lab3d') {
              return (
                <Lab3DView
                  initialScene={activeLabScene}
                  studentGrade={activeStudent.grade}
                  canSwitchGrade={canSwitchGrade}
                  onSceneExplored={handleSceneExplored}
                />
              );
            }
            if (tool === 'notes') {
              return (
                <NotesView
                  studentGrade={activeStudent.grade}
                  canSwitchGrade={canSwitchGrade}
                  notes={state.notes}
                  onAddNote={handleAddNote}
                  onToggleBookmark={(id) =>
                    setState((prev) => ({
                      ...prev,
                      notes: prev.notes.map((n) => (n.id === id ? { ...n, bookmarked: !n.bookmarked } : n)),
                    }))
                  }
                  onDeleteNote={(id) =>
                    setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }))
                  }
                />
              );
            }
            if (tool === 'progress') {
              return (
                <ProgressView
                  mastery={studentMastery}
                  studyData={studentStudyData}
                  attempts={state.attempts.filter((a) => a.studentId === activeStudent.id)}
                />
              );
            }
            return (
              <SettingsView
                settings={state.settings}
                canResetWorkspace={canSwitchGrade}
                onUpdateSettings={(patch) =>
                  setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
                }
                onResetWorkspace={() => {
                  if (!canSwitchGrade) return;
                  setState((prev) => ({
                    ...createInitialState(),
                    authUser: prev.authUser,
                    activeRole: prev.activeRole,
                  }));
                }}
              />
            );
          }}
        />
        <SignInModal
          open={signInOpen}
          onClose={() => setSignInOpen(false)}
          activeRole={state.activeRole}
          authUser={state.authUser}
          onAuthenticated={handleAuthenticated}
          onSignOut={handleSignOut}
        />
        {canAccessAdmin && (
          <AdminClassSwitcher
            students={state.students}
            activeStudentId={activeStudent.id}
            activeRole={state.activeRole}
            onSelectClassStudent={(id) => {
              const target = state.students.find((s) => s.id === id);
              if (target) syncDefaultsForStudent(target);
              setState((prev) => ({ ...prev, activeStudentId: id, activeRole: 'student' }));
              setActiveView('home');
            }}
            onBackToAdmin={() => handleRoleSwitch('super_admin')}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`min-h-dvh bg-[#F7F9FC] dark:bg-[#0B1020] text-[#172033] dark:text-[#F8FAFC] ${
        THEME_CLASS[state.settings.theme] || ''
      } ${state.settings.fontSize === 'large' ? 'text-[17px]' : ''}`}
    >
      {/* Top Bar — Clean 3-zone contract */}
      <header className="no-print sticky top-0 z-30 h-15 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1020]/95 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileNavOpen}
            className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={() => handleRoleSwitch('student')}
            className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            EduNova AI
          </button>
        </div>

        {/* Clean single-line role links — shown only when user can switch between portals */}
        {canAccessSupervisor && (
          <nav className="hidden md:flex items-center gap-3 lg:gap-6 text-sm font-medium shrink-0" aria-label="Portal switcher">
            <button
              type="button"
              onClick={() => handleRoleSwitch('student')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                state.activeRole === 'student'
                  ? 'text-indigo-600 dark:text-indigo-400 underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {canSwitchGrade ? 'Student Preview' : 'My Learning'}
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('supervisor')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                state.activeRole === 'supervisor'
                  ? 'text-indigo-600 dark:text-indigo-400 underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Supervisor
            </button>
            {canAccessAdmin && (
              <button
                type="button"
                onClick={() => handleRoleSwitch('super_admin')}
                className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  state.activeRole === 'super_admin'
                    ? 'text-indigo-600 dark:text-indigo-400 underline underline-offset-8 decoration-2'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Super Admin
              </button>
            )}
          </nav>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {state.authUser ? (
            <>
              <div
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
                title={`Signed in as ${state.authUser.name}`}
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{state.authUser.name.split(' ')[0]}</span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 dark:hover:border-rose-900 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setSignInOpen(true)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Sign In</span>
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              setState((prev) => ({
                ...prev,
                settings: { ...prev.settings, darkMode: !prev.settings.darkMode },
              }))
            }
            aria-label="Toggle dark mode"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            {state.settings.darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <div className="flex max-w-[1440px] mx-auto">
        {mobileNavOpen && (
          <div
            aria-hidden="true"
            onClick={() => setMobileNavOpen(false)}
            className="no-print fixed inset-0 top-15 z-40 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
          />
        )}
        {/* Desktop & Mobile Sidebar */}
        <aside
          className={`no-print ${
            mobileNavOpen ? 'fixed top-15 bottom-0 left-0 z-[45] block shadow-xl' : 'hidden'
          } lg:block lg:sticky lg:top-15 lg:h-[calc(100dvh-3.75rem)] w-60 max-w-[82vw] shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1020] overflow-y-auto p-4 pb-8 space-y-6`}
        >
          {/* Active profile summary */}
          <div className="flex items-center gap-3 px-2">
            {state.activeRole === 'student' && activeStudent.avatarUrl ? (
              <img
                src={activeStudent.avatarUrl}
                alt={activeStudent.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 flex items-center justify-center text-xs font-bold shrink-0">
                {state.activeRole === 'student'
                  ? activeStudent.preferredName.slice(0, 2).toUpperCase()
                  : state.activeRole === 'supervisor'
                    ? 'SV'
                    : 'SA'}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate text-slate-900 dark:text-slate-100">
                {state.activeRole === 'student'
                  ? activeStudent.name
                  : state.activeRole === 'supervisor'
                    ? 'Parent / Supervisor'
                    : 'Super Admin'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {state.activeRole === 'student'
                  ? `Class ${activeStudent.grade} · ${activeStudent.board}`
                  : state.activeRole === 'supervisor'
                    ? 'Supervisor Portal'
                    : 'Platform Admin'}
              </div>
            </div>
          </div>

          {/* Student switcher visible strictly to Supervisor / Super Admin */}
          {state.activeRole === 'student' && canSwitchGrade && (
            <div className="px-2">
              <label htmlFor="stu-switcher" className="block text-[10px] font-medium uppercase tracking-wider text-slate-400 mb-1">
                Preview Class Profile
              </label>
              <select
                id="stu-switcher"
                value={activeStudent.id}
                onChange={(e) => handleSwitchStudent(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                {state.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.grade === 0 ? 'KG' : `Class ${s.grade}`} · {s.preferredName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Mobile role selector — strictly filtered by verified role */}
          {canAccessSupervisor && (
            <div className="md:hidden flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-[11px]">
              {(['student', ...(canAccessSupervisor ? ['supervisor'] : []), ...(canAccessAdmin ? ['super_admin'] : [])] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => handleRoleSwitch(r)}
                  className={`flex-1 py-1.5 rounded-md font-medium cursor-pointer ${
                    state.activeRole === r ? 'bg-white dark:bg-[#151C30] shadow-sm' : 'text-slate-500'
                  }`}
                >
                  {r === 'super_admin' ? 'Admin' : r === 'supervisor' ? 'Parent' : 'Student'}
                </button>
              ))}
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-4">
            {state.activeRole === 'student' &&
              studentNavGroups.map((group) => (
                <div key={group.label} className="space-y-1">
                  <div className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {group.label}
                  </div>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active =
                      item.id === 'achievements' && isClass1Student
                        ? class1DrawerOpen
                        : activeView === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              ))}

            {state.activeRole === 'supervisor' && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView('supervisor_overview')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 cursor-pointer"
                >
                  <Users className="h-4 w-4" />
                  Student Progress
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('student')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <GraduationCap className="h-4 w-4" />
                  Student View
                </button>
              </>
            )}

            {state.activeRole === 'super_admin' && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveView('admin_overview')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 cursor-pointer"
                >
                  <Shield className="h-4 w-4" />
                  Platform Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('student')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <GraduationCap className="h-4 w-4" />
                  Student View
                </button>
              </>
            )}
          </nav>

          {/* Curriculum Summary */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 space-y-1 px-2">
            {isClass1Student ? (
              <>
                <div className="font-medium text-slate-700 dark:text-slate-300">SCERT Kerala · Class 1</div>
                <p className="leading-snug tabular-nums">8 Books · 43 Units · 101 Chapters</p>
              </>
            ) : (
              <>
                <div className="font-medium text-slate-700 dark:text-slate-300">
                  {activeStudent.board} · Class {activeStudent.grade}
                </div>
                <p className="leading-snug tabular-nums">
                  {CHAPTERS.filter((c) => c.grade === activeStudent.grade).length} Study Chapters
                </p>
              </>
            )}
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 p-4 pb-44 sm:p-6 md:pb-28 lg:p-8">
          {state.activeRole === 'supervisor' && canAccessSupervisor ? (
            <SupervisorDashboard
              students={state.students}
              activeStudentId={state.activeStudentId}
              onSelectStudent={(id) => setState((prev) => ({ ...prev, activeStudentId: id }))}
              mastery={studentMastery}
              attempts={state.attempts}
              planTasks={state.planTasks}
              studyData={studentStudyData}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onUpdateStudentSafety={handleUpdateStudentSafety}
              onAddStudent={handleAddStudent}
            />
          ) : state.activeRole === 'super_admin' && canAccessAdmin ? (
            <SuperAdminDashboard
              health={health}
              importJobs={state.importJobs}
              customQuestions={state.customQuestions}
              auditLog={state.auditLog}
              activeStudentId={activeStudent.id}
              activeStudentName={activeStudent.name}
              students={state.students}
              onPreviewClassStudent={(id) => {
                const target = state.students.find((s) => s.id === id);
                if (target) syncDefaultsForStudent(target);
                setState((prev) => ({ ...prev, activeStudentId: id, activeRole: 'student' }));
                setActiveView('home');
              }}
              onApproveImport={handleApproveImport}
              onRegisterImport={(job) =>
                setState((prev) => ({ ...prev, importJobs: [job, ...prev.importJobs] }))
              }
              onAddCustomQuestions={(qs) =>
                setState((prev) => ({ ...prev, customQuestions: [...qs, ...prev.customQuestions] }))
              }
            />
          ) : (activeView === 'home' || activeView === 'subjects') && isClass1Student ? (
            <Class1JourneyView
              studentId={
                state.authUser?.role === 'student'
                  ? state.authUser.studentId || state.authUser.userId
                  : activeStudent.id
              }
              studentName={activeStudent.preferredName || activeStudent.name}
              isStaff={canSwitchGrade}
              externalRewardsTick={class1RewardsTick}
              onSummaryChange={setClass1Summary}
              onOpen3DScene={(sceneId) => handleNavigate('lab3d', { sceneId })}
              onOpenInClassroom={(chapterId) =>
                handleNavigate('classroom', {
                  lessonId: getClass1LessonIdForChapter(chapterId),
                  chapterId,
                })
              }
            />
          ) : activeView === 'home' ? (
            <StudentHomeView
              student={activeStudent}
              completedLessons={studentCompletedLessons}
              completedPlayChapters={studentCompletedPlay}
              exploredChapters={studentExploredChapters}
              flashcardsReviewed={state.flashcardsReviewed || 0}
              attempts={state.attempts}
              mastery={studentMastery}
              planTasks={state.planTasks}
              onToggleTask={handleToggleTask}
              onNavigate={handleNavigate}
            />
          ) : activeView === 'subjects' ? (
            <SubjectsView
              student={activeStudent}
              canSwitchGrade={canSwitchGrade}
              completedLessons={studentCompletedLessons}
              completedPlayChapters={studentCompletedPlay}
              exploredChapters={studentExploredChapters}
              attempts={state.attempts.filter((a) => a.studentId === activeStudent.id)}
              onExploreChapter={handleExploreChapter}
              onNavigate={handleNavigate}
            />
          ) : activeView === 'classroom' ? (
            <ClassroomView
              activeLessonId={activeLessonId}
              onSelectLesson={setActiveLessonId}
              boardStyle={state.settings.boardStyle}
              onChangeBoardStyle={(boardStyle) =>
                setState((prev) => ({ ...prev, settings: { ...prev.settings, boardStyle } }))
              }
              speechRate={state.settings.speechRate}
              onChangeSpeechRate={(speechRate) =>
                setState((prev) => ({ ...prev, settings: { ...prev.settings, speechRate } }))
              }
              preferredLanguage={state.settings.preferredLanguage}
              onChangeLanguage={(preferredLanguage) =>
                setState((prev) => ({ ...prev, settings: { ...prev.settings, preferredLanguage } }))
              }
              aiChatEnabled={activeStudent.aiChatEnabled}
              voiceEnabled={activeStudent.voiceEnabled}
              reducedMotion={state.settings.reducedMotion}
              completedLessons={studentCompletedLessons}
              completedPlayChapters={studentCompletedPlay}
              exploredChapters={studentExploredChapters}
              attempts={state.attempts.filter((a) => a.studentId === activeStudent.id)}
              onCompleteLesson={handleCompleteLesson}
              onCompletePlayChapter={handleCompletePlayChapter}
              onExploreChapter={handleExploreChapter}
              onOpenAssessment={(chapterId) => handleNavigate('assessments', { chapterId })}
              onOpenLab={(sceneId) => handleNavigate('lab3d', { sceneId })}
              onAddNote={handleAddNote}
              grade={activeStudent.grade}
              board={activeStudent.board}
              canSwitchGrade={canSwitchGrade}
            />
          ) : activeView === 'playground' ? (
            <InteractiveStudioView
              initialTool={activeStudioTool}
              initialChapterId={activeStudioChapterId}
              studentGrade={activeStudent.grade}
              canSwitchGrade={canSwitchGrade}
              completedPlayChapters={studentCompletedPlay}
              onCompletePlayChapter={handleCompletePlayChapter}
              solvedChallenges={state.solvedStudioChallenges || []}
              onSolveChallenge={handleSolveChallenge}
              onNavigateTo3D={(sceneId) => handleNavigate('lab3d', { sceneId })}
            />
          ) : activeView === 'engines' ? (
            <EnginesLabView
              studentGrade={activeStudent.grade}
              preferredLanguage={state.settings.preferredLanguage}
              initialTab={enginesInitialTab}
            />
          ) : activeView === 'lab3d' ? (
            <Lab3DView
              initialScene={activeLabScene}
              studentGrade={activeStudent.grade}
              canSwitchGrade={canSwitchGrade}
              onSceneExplored={handleSceneExplored}
            />
          ) : activeView === 'assessments' ? (
            <AssessmentView
              initialChapterId={activeAssessmentChapterId}
              studentGrade={activeStudent.grade}
              canSwitchGrade={canSwitchGrade}
              customQuestions={state.customQuestions}
              studentId={activeStudent.id}
              attempts={state.attempts}
              onSubmitAttempt={handleSubmitAttempt}
            />
          ) : activeView === 'revision' ? (
            <RevisionFlashcardsView
              studentGrade={activeStudent.grade}
              canSwitchGrade={canSwitchGrade}
              flashcards={state.flashcards}
              mastery={studentMastery}
              onRateCard={handleRateCard}
              onAddCard={handleAddCard}
              onPracticeChapter={(chapterId) => handleNavigate('assessments', { chapterId })}
            />
          ) : activeView === 'notes' ? (
            <NotesView
              studentGrade={activeStudent.grade}
              canSwitchGrade={canSwitchGrade}
              notes={state.notes}
              onAddNote={handleAddNote}
              onToggleBookmark={(id) =>
                setState((prev) => ({
                  ...prev,
                  notes: prev.notes.map((n) => (n.id === id ? { ...n, bookmarked: !n.bookmarked } : n)),
                }))
              }
              onDeleteNote={(id) =>
                setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }))
              }
            />
          ) : activeView === 'progress' ? (
            <ProgressView
              mastery={studentMastery}
              studyData={studentStudyData}
              attempts={state.attempts.filter((a) => a.studentId === activeStudent.id)}
            />
          ) : activeView === 'achievements' ? (
            <AchievementsView
              hasHighScore={hasHighScore}
              completedLessons={studentCompletedLessons}
              attemptsCount={state.attempts.filter((a) => a.studentId === activeStudent.id).length}
              flashcardsReviewed={state.flashcardsReviewed || 0}
              exploredLabScenes={state.exploredLabScenes || []}
              solvedStudioChallenges={state.solvedStudioChallenges || []}
              notesCount={state.notes.length}
              masteredCount={studentMastery.filter((m) => m.level === 'Mastered' || m.level === 'Proficient').length}
              points={activeStudent.points}
            />
          ) : (
            <SettingsView
              settings={state.settings}
              canResetWorkspace={canSwitchGrade}
              onUpdateSettings={(patch) =>
                setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
              }
              onResetWorkspace={() => {
                if (!canSwitchGrade) return;
                setState((prev) => ({
                  ...createInitialState(),
                  authUser: prev.authUser,
                  activeRole: prev.activeRole,
                }));
              }}
            />
          )}
        </main>
      </div>

      {isClass1Student && state.activeRole === 'student' && (
        <Class1StickerAndAwardsDrawer
          open={class1DrawerOpen}
          onClose={() => {
            setClass1DrawerOpen(false);
            setClass1RewardsTick((t) => t + 1);
          }}
          studentId={
            state.authUser?.role === 'student'
              ? state.authUser.studentId || state.authUser.userId
              : activeStudent.id
          }
          studentName={activeStudent.preferredName || activeStudent.name}
          totalStars={class1Summary.totalStars}
          masteredCount={class1Summary.masteredCount}
        />
      )}

      {state.activeRole === 'student' && (
        <nav
          aria-label="Mobile quick navigation"
          className={`no-print md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B1020]/95 backdrop-blur-xs grid ${
            isClass1Student ? 'grid-cols-5' : 'grid-cols-4'
          } px-1 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))]`}
        >
          {(isClass1Student
            ? [
                { id: 'home' as RouteView, label: 'Journey', icon: BookOpen },
                { id: 'classroom' as RouteView, label: 'Teacher', icon: GraduationCap },
                { id: 'playground' as RouteView, label: 'Play', icon: Calculator },
                { id: 'lab3d' as RouteView, label: '3D Lab', icon: Box },
                { id: 'achievements' as RouteView, label: 'Awards', icon: Award },
              ]
            : [
                { id: 'home' as RouteView, label: 'Home', icon: Home },
                { id: 'subjects' as RouteView, label: 'Subjects', icon: BookOpen },
                { id: 'assessments' as RouteView, label: 'Quiz', icon: ClipboardCheck },
                { id: 'revision' as RouteView, label: 'Revise', icon: RefreshCw },
              ]
          ).map((item) => {
            const Icon = item.icon;
            const active =
              item.id === 'achievements' && isClass1Student
                ? class1DrawerOpen
                : activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[48px] min-w-0 flex flex-col items-center justify-center gap-0.5 px-0.5 rounded-lg text-[10px] sm:text-[11px] font-semibold cursor-pointer ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate max-w-full leading-tight">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      <GlobalAudioDock offsetForMobileNav={state.activeRole === 'student'} />

      <SignInModal
        open={signInOpen}
        onClose={() => setSignInOpen(false)}
        activeRole={state.activeRole}
        authUser={state.authUser}
        onAuthenticated={handleAuthenticated}
        onSignOut={handleSignOut}
      />
      {canAccessAdmin && (
        <AdminClassSwitcher
          students={state.students}
          activeStudentId={activeStudent.id}
          activeRole={state.activeRole}
          onSelectClassStudent={(id) => {
            const target = state.students.find((s) => s.id === id);
            if (target) syncDefaultsForStudent(target);
            setState((prev) => ({ ...prev, activeStudentId: id, activeRole: 'student' }));
            setActiveView('home');
          }}
          onBackToAdmin={() => handleRoleSwitch('super_admin')}
        />
      )}
    </div>
  );
}
