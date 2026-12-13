import { useMemo, useRef, useState } from 'react';
import { FileImage, FileText, UploadCloud, X } from 'lucide-react';
import PropTypes from 'prop-types';
import { uploadPaper } from '../../../utils/adminApi';
import {
  ACCEPT, MAX_FILE_BYTES, button, card, currentSession, errorText, fileSize, input, label, programmeGroups, recentSessions, termName,
} from './shared';

const CHECKS = [
  'The paper is readable: every page is there, the right way up and in focus.',
  'Programme, semester, subject, session and exam type above match the paper.',
  'It has no student names, roll numbers, signatures or written answers.',
];

const blank = { programmeId: '', term: '', subjectId: '', examTypeId: '', session: currentSession(), note: '' };

/**
 * Pick programme, semester, subject, session and exam type, then upload.
 * Published at once. An identical file is refused; a second paper for the
 * same slot asks first.
 */
const AddPaper = ({ catalogue, onUploaded, onSuccess, onError }) => {
  const { programmes, subjects, examTypes } = catalogue;
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null);
  const [checks, setChecks] = useState(CHECKS.map(() => false));
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef(null);

  const active = programmes.filter((p) => p.isActive);
  const programme = programmes.find((p) => p.id === Number(form.programmeId));
  const termSubjects = useMemo(
    () => subjects.filter((s) => s.isActive && s.links.some((l) => l.programmeId === Number(form.programmeId) && l.term === Number(form.term))),
    [subjects, form.programmeId, form.term]
  );
  const allowedExams = examTypes.filter((e) => e.isActive && programme?.examTypeIds.includes(e.id));
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const pickFile = (f) => {
    if (fileInput.current) fileInput.current.value = '';
    if (!f) return setFile(null);
    if (f.size > MAX_FILE_BYTES) {
      onError(`${f.name} is ${fileSize(f.size)}. The limit is 10 MB.`);
      return setFile(null);
    }
    setFile(f);
  };

  const send = async (confirmDuplicate) => {
    try {
      setBusy(true);
      setProgress(0);
      const res = await uploadPaper({ ...form, confirmDuplicate: confirmDuplicate ? 'true' : undefined }, file, setProgress);
      const p = res.data.paper;
      onSuccess(`Published: ${p.subject.title}, ${p.session}, ${p.examType.label}`);
      setForm({ ...form, subjectId: '', note: '' });
      setFile(null);
      setChecks(CHECKS.map(() => false));
      onUploaded();
    } catch (error) {
      const code = error.response?.data?.errors?.[0]?.code;
      if (code === 'slot_taken' && !confirmDuplicate) {
        const status = error.response.data.errors[0].status;
        if (window.confirm(`This subject already has a ${status} paper for ${form.session} and this exam type (for example, another set). Upload this one as well?`)) {
          await send(true);
          return;
        }
      } else {
        onError(errorText(error));
      }
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const ready = form.programmeId && form.term && form.subjectId && form.examTypeId && form.session && file && checks.every(Boolean);

  return (
    <form className={`${card} space-y-5 max-w-3xl`} onSubmit={(e) => { e.preventDefault(); if (ready) send(false); }}>
      <div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add a paper</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">PDF, JPG or PNG up to 10 MB. It is published as soon as it is uploaded.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={label} htmlFor="paper-programme">Programme</label>
          <select id="paper-programme" className={input} value={form.programmeId} required
            onChange={(e) => set({ programmeId: e.target.value, term: '', subjectId: '', examTypeId: '' })}>
            <option value="">Choose a programme</option>
            {programmeGroups(active).map(([group, list]) => (
              <optgroup key={group} label={group}>{list.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="paper-term">{programme?.termType === 'annual' ? 'Year' : 'Semester'}</label>
          <select id="paper-term" className={input} value={form.term} required disabled={!programme}
            onChange={(e) => set({ term: e.target.value, subjectId: '' })}>
            <option value="">Choose</option>
            {programme && Array.from({ length: programme.durationTerms }, (_, i) => (
              <option key={i + 1} value={i + 1}>{termName(programme, i + 1)}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="paper-subject">Subject</label>
          <select id="paper-subject" className={input} value={form.subjectId} required disabled={!form.term}
            onChange={(e) => set({ subjectId: e.target.value })}>
            <option value="">{form.term && termSubjects.length === 0 ? 'No subjects: add them under Catalogue' : 'Choose a subject'}</option>
            {termSubjects.map((s) => <option key={s.id} value={s.id}>{s.code ? `${s.code} · ${s.title}` : s.title}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="paper-session">Session</label>
          <select id="paper-session" className={input} value={form.session} onChange={(e) => set({ session: e.target.value })}>
            {recentSessions().map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="paper-exam">Exam</label>
          <select id="paper-exam" className={input} value={form.examTypeId} required disabled={!programme}
            onChange={(e) => set({ examTypeId: e.target.value })}>
            <option value="">Choose</option>
            {allowedExams.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className={label} htmlFor="paper-note">Note for students (optional)</label>
          <input id="paper-note" className={input} value={form.note} maxLength={300} placeholder="e.g. Set B, or the morning shift"
            onChange={(e) => set({ note: e.target.value })} />
        </div>
        <div className="md:col-span-2">
          <span className={label}>File</span>
          <input id="paper-file" ref={fileInput} type="file" accept={ACCEPT} className="sr-only"
            onChange={(e) => pickFile(e.target.files?.[0])} />
          {file ? (
            <div className="flex items-center gap-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-900/20">
              <div className="shrink-0 w-11 h-11 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm">
                {file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
                  ? <FileText className="w-6 h-6 text-red-500" />
                  : <FileImage className="w-6 h-6 text-sky-500" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate" title={file.name}>{file.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{fileSize(file.size)}</p>
              </div>
              <label htmlFor="paper-file" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer">
                Change
              </label>
              <button type="button" onClick={() => pickFile(null)} disabled={busy} aria-label="Remove file"
                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-white dark:hover:bg-gray-800 disabled:opacity-50">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label
              htmlFor="paper-file"
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files?.[0]); }}
              className={`flex flex-col items-center justify-center gap-2 px-4 py-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors text-center ${
                dragging
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-emerald-400 hover:bg-gray-50 dark:hover:bg-gray-700/40'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <UploadCloud className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">Choose a file</span> or drag it here
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">PDF, JPG or PNG · up to 10 MB</p>
            </label>
          )}
          {progress !== null && (
            <div className="mt-2 h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className={label}>Before publishing, check that</legend>
        {CHECKS.map((c, i) => (
          <label key={c} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" className="mt-0.5" checked={checks[i]} onChange={(e) => setChecks(checks.map((v, j) => (j === i ? e.target.checked : v)))} />
            {c}
          </label>
        ))}
      </fieldset>

      <div className="flex items-center gap-4">
        <button type="submit" className={`${button} inline-flex items-center gap-2`} disabled={!ready || busy}>
          <UploadCloud className="w-4 h-4" />
          {busy ? 'Uploading…' : 'Publish paper'}
        </button>
        {progress !== null && <span className="text-sm text-gray-500">{progress}%</span>}
      </div>
    </form>
  );
};

AddPaper.propTypes = {
  catalogue: PropTypes.object.isRequired,
  onUploaded: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default AddPaper;
