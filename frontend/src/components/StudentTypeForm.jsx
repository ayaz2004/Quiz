import { useEffect, useState } from 'react';
import { CheckSquare, GraduationCap, Square, Target } from 'lucide-react';
import { getProgrammes } from '../utils/studyProfileApi';

const UNIVERSITIES = [
  { code: 'JMI', name: 'Jamia Millia Islamia' },
  { code: 'AMU', name: 'Aligarh Muslim University' },
];

const Choice = ({ icon: Icon, title, body, selected, onToggle }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={selected}
    onClick={onToggle}
    className={`flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
      selected
        ? 'border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-500/10'
        : 'border-gray-200 bg-white hover:border-emerald-300 dark:border-gray-700 dark:bg-gray-800'
    }`}
  >
    <span className={`rounded-xl p-2 ${selected ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
      <Icon className="h-6 w-6" aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-bold text-gray-900 dark:text-white">{title}</span>
      <span className="block text-sm text-gray-600 dark:text-gray-300">{body}</span>
    </span>
    {selected ? (
      <CheckSquare className="h-6 w-6 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
    ) : (
      <Square className="h-6 w-6 text-gray-400" aria-hidden="true" />
    )}
  </button>
);

const fieldClass =
  'w-full rounded-xl border-2 border-gray-300 bg-white px-3 py-2.5 text-gray-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white';

/**
 * "What brings you to Unistia?": preparing for an entrance exam, studying
 * at JMI or AMU, or both. Enrolled students also give their university,
 * programme and year. Saved on the account, shared with the app.
 */
const StudentTypeForm = ({ initial, onSave, submitLabel = 'Save' }) => {
  const [preparing, setPreparing] = useState(initial?.preparing ?? false);
  const [enrolled, setEnrolled] = useState(initial?.enrolled ?? false);
  const [university, setUniversity] = useState(initial?.university ?? 'JMI');
  const [programmeId, setProgrammeId] = useState(initial?.programmeId ? String(initial.programmeId) : '');
  const [year, setYear] = useState(initial?.year ? String(initial.year) : '');
  const [programmes, setProgrammes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!enrolled) return undefined;
    let cancelled = false;
    getProgrammes(university).then((list) => {
      if (!cancelled) setProgrammes(list);
    });
    return () => {
      cancelled = true;
    };
  }, [enrolled, university]);

  const submit = async (e) => {
    e.preventDefault();
    if (!preparing && !enrolled) {
      setStatus({ type: 'error', text: 'Pick at least one.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      await onSave({ preparing, enrolled, university, programmeId, year });
      setStatus({ type: 'success', text: 'Saved. The app shows the same on your phone.' });
    } catch (err) {
      setStatus({ type: 'error', text: err?.response?.data?.message || 'Could not save. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Choice
          icon={Target}
          title="Preparing for an entrance exam"
          body="Previous year quizzes, cutoffs and admission results"
          selected={preparing}
          onToggle={() => setPreparing((v) => !v)}
        />
        <Choice
          icon={GraduationCap}
          title="I study at Jamia or AMU"
          body="Semester papers, scholarships and campus help"
          selected={enrolled}
          onToggle={() => setEnrolled((v) => !v)}
        />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400">Doing both? Tick both.</p>

      {enrolled && (
        <div className="grid gap-3 rounded-2xl border border-gray-200 p-4 dark:border-gray-700 md:grid-cols-3">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200">
            University
            <select
              className={`${fieldClass} mt-1`}
              value={university}
              onChange={(e) => {
                setUniversity(e.target.value);
                setProgrammeId('');
              }}
            >
              {UNIVERSITIES.map((u) => (
                <option key={u.code} value={u.code}>{u.name}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200">
            Programme
            <select className={`${fieldClass} mt-1`} value={programmeId} onChange={(e) => setProgrammeId(e.target.value)}>
              <option value="">{programmes.length ? 'Choose your programme' : 'Not listed yet'}</option>
              {programmes.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}{p.department?.name ? ` (${p.department.name})` : ''}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200">
            Year
            <select className={`${fieldClass} mt-1`} value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">Choose</option>
              {[1, 2, 3, 4, 5, 6].map((y) => (
                <option key={y} value={y}>Year {y}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {status && (
        <p
          role="status"
          className={`text-sm font-medium ${status.type === 'success' ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-600 dark:text-red-400'}`}
        >
          {status.text}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-emerald-600 px-6 py-2.5 font-semibold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
};

export default StudentTypeForm;
