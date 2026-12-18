import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ClipboardList, FileText, GraduationCap, HelpCircle, ListChecks, Target, Trophy, Award } from 'lucide-react';
import StudentTypeForm from '../StudentTypeForm';

const PREP_LINKS = [
  { to: '/jmi-pyq', label: 'JMI previous papers', icon: BookOpen },
  { to: '/amu-pyq', label: 'AMU previous papers', icon: BookOpen },
  { to: '/quizzes', label: 'Mock tests', icon: ClipboardList },
  { to: '/jmi-result', label: 'JMI admission results', icon: Trophy },
  { to: '/scholarships', label: 'Scholarships', icon: Award },
];

const studentLinks = (type) => [
  type?.programmeId
    ? { to: `/papers/programme/${type.programmeId}`, label: `${type.programmeName} papers`, icon: FileText }
    : { to: '/papers', label: 'Semester papers', icon: FileText },
  { to: '/tracked-results', label: 'Semester results', icon: ListChecks },
  { to: '/scholarships', label: 'Scholarships', icon: Award },
  { to: '/ask-question', label: 'Ask a question', icon: HelpCircle },
];

const Section = ({ icon: Icon, title, body, links, mine }) => (
  <section
    aria-label={title}
    className={`rounded-3xl border p-5 shadow-sm sm:p-6 ${
      mine
        ? 'border-emerald-400 bg-emerald-50/95 dark:border-emerald-400/40 dark:bg-emerald-500/10'
        : 'border-gray-200 bg-white/90 dark:border-gray-700 dark:bg-gray-800/80'
    }`}
  >
    <div className="flex items-center gap-3">
      <span className="rounded-2xl bg-emerald-600 p-2.5 text-white">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="text-xl font-black text-gray-900 dark:text-white">{title}</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300">{body}</p>
      </div>
      {mine && (
        <span className="ml-auto shrink-0 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">Your section</span>
      )}
    </div>
    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      {links.map(({ to, label, icon: LinkIcon }) => (
        <Link
          key={to + label}
          to={to}
          className="group flex min-h-11 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800 hover:border-emerald-500 hover:text-emerald-700 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-100 dark:hover:text-emerald-300"
        >
          <LinkIcon className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        </Link>
      ))}
    </div>
  </section>
);

/**
 * Two sections, one for entrance aspirants and one for JMI/AMU students.
 * Signed-in users see their own first and marked; those who have not said
 * who they are get a short prompt to choose, saved on their account.
 */
const daysTo = (date) => {
  if (!date) return null;
  const d = new Date(date);
  const today = new Date();
  d.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const days = Math.round((d - today) / 86400000);
  return days >= 0 ? days : null;
};

/** "Target: JMI MCA · 42 days to go", from the study profile the app also uses. */
const prepSummary = (profile) => {
  if (!profile?.targetCourseName) return null;
  const days = daysTo(profile.examDate);
  return `Target: ${profile.targetCourseName}${days != null ? ` · ${days === 0 ? 'exam today' : `${days} day${days === 1 ? '' : 's'} to go`}` : ''}`;
};

const AudienceSections = ({ isAuthenticated, studentType, studyProfile, loading, onSave }) => {
  const [editing, setEditing] = useState(false);

  const prep = (
    <Section
      key="prep"
      icon={Target}
      title="Entrance preparation"
      body={(studentType?.preparing && prepSummary(studyProfile)) || 'For students preparing for JMI and AMU entrance exams'}
      links={PREP_LINKS}
      mine={!!studentType?.preparing}
    />
  );
  const college = (
    <Section
      key="college"
      icon={GraduationCap}
      title={studentType?.enrolled && studentType.university ? `${studentType.university} students` : 'University students'}
      body={
        studentType?.enrolled && studentType.programmeName
          ? `${studentType.programmeName}${studentType.year ? `, year ${studentType.year}` : ''}`
          : 'For students already studying at Jamia or AMU'
      }
      links={studentLinks(studentType?.enrolled ? studentType : null)}
      mine={!!studentType?.enrolled}
    />
  );
  // Enrolled-only students see their section first.
  const sections = studentType?.enrolled && !studentType.preparing ? [college, prep] : [prep, college];

  const askToChoose = isAuthenticated && !loading && (!studentType || editing);

  return (
    <div className="relative z-10 space-y-4">
      {askToChoose && (
        <section
          aria-label="Choose your section"
          className="rounded-3xl border border-amber-300 bg-amber-50/95 p-5 shadow-sm dark:border-amber-400/30 dark:bg-amber-500/10 sm:p-6"
        >
          <h2 className="text-xl font-black text-gray-900 dark:text-white">What brings you to Unistia?</h2>
          <p className="mb-4 text-sm text-gray-700 dark:text-gray-300">
            Tell us once and we will show the right tools first, here and in the app.
          </p>
          <StudentTypeForm
            initial={studentType}
            onSave={async (t) => {
              await onSave(t);
              setEditing(false);
            }}
            submitLabel="Continue"
          />
        </section>
      )}
      <div className="grid gap-4 lg:grid-cols-2">{sections}</div>
      {isAuthenticated && studentType && !editing && (
        <p className="text-right text-sm">
          <button type="button" onClick={() => setEditing(true)} className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300">
            Change your section
          </button>
        </p>
      )}
    </div>
  );
};

export default AudienceSections;
