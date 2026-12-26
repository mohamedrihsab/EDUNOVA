import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Shield, X } from 'lucide-react';
import type { StudentProfile, UserRole } from '../types/edunova';

interface AdminClassSwitcherProps {
  students: StudentProfile[];
  activeStudentId: string;
  activeRole: UserRole;
  onSelectClassStudent: (studentId: string) => void;
  onBackToAdmin: () => void;
}

const gradeLabel = (grade: number) => (grade === 0 ? 'KG' : `Class ${grade}`);

/**
 * Floating Admin Class Preview Switcher.
 * Rendered strictly when signed in as Super Admin while previewing a Student class view,
 * so Admins can jump effortlessly between KG, Class 1, Class 2, Class 3, Class 4, and Class 6
 * or return immediately to the Super Admin console.
 */
export const AdminClassSwitcher: React.FC<AdminClassSwitcherProps> = ({
  students,
  activeStudentId,
  activeRole,
  onSelectClassStudent,
  onBackToAdmin,
}) => {
  const [expanded, setExpanded] = useState(false);

  if (activeRole === 'super_admin') return null;

  // Pick one representative profile per class grade in ascending order (KG, 1, 2, 3, 4, 6...)
  const byGrade = new Map<number, StudentProfile>();
  for (const s of students) {
    if (!byGrade.has(s.grade)) byGrade.set(s.grade, s);
  }
  const classOptions = Array.from(byGrade.entries())
    .sort(([a], [b]) => a - b)
    .map(([, stu]) => stu);

  const activeStu = students.find((s) => s.id === activeStudentId);

  return (
    <div className="no-print fixed bottom-20 md:bottom-5 right-3 sm:right-5 z-50 flex flex-col items-end gap-2">
      {expanded && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-white/98 dark:bg-[#10172A]/98 backdrop-blur-md shadow-2xl p-3 w-64 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800 dark:text-slate-100">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Admin Class Switcher
            </span>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Close switcher"
              className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {classOptions.map((stu) => {
              const active = stu.grade === activeStu?.grade;
              return (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() => {
                    onSelectClassStudent(stu.id);
                    setExpanded(false);
                  }}
                  className={`px-2.5 py-2 rounded-xl border text-xs font-bold text-left cursor-pointer transition-colors ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  <div>{gradeLabel(stu.grade)}</div>
                  <div className={`text-[10px] font-medium truncate ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                    {stu.preferredName}
                  </div>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setExpanded(false);
              onBackToAdmin();
            }}
            className="w-full py-2 rounded-xl bg-slate-900 dark:bg-indigo-500 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Shield className="h-3.5 w-3.5" />
            Back to Admin Console
          </button>
        </div>
      )}

      <div className="flex items-center gap-1.5 rounded-full bg-slate-900/95 dark:bg-indigo-600/95 text-white shadow-xl border border-white/15 pl-3 pr-1.5 py-1.5 text-xs font-bold">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="inline-flex items-center gap-1.5 cursor-pointer pr-1"
        >
          <Shield className="h-3.5 w-3.5 text-amber-300" />
          <span>{activeStu ? gradeLabel(activeStu.grade) : 'Preview'}</span>
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={onBackToAdmin}
          className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-semibold cursor-pointer"
        >
          Admin
        </button>
      </div>
    </div>
  );
};
