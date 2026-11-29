import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Building2, ChevronRight, Download, Eye, FileText, Image as ImageIcon, Layers, Search } from 'lucide-react';
import usePageSeo from '../hooks/usePageSeo';
import { seoFor } from '../config/seoPages';
import api from '../utils/api';

// University exam papers for students: Faculty -> Department -> Programme ->
// Semester -> Subject, then open a paper. Read only.

const API_URL = import.meta.env.VITE_API_URL;
const fileLink = (paper, download = false) => `${API_URL}/api/papers/files/${paper.id}${download ? '?download=1' : ''}`;
const termWord = (programme) => (programme?.termType === 'annual' ? 'Year' : 'Semester');
const LEVEL = { school: 'School', diploma: 'Diploma', ug: 'Undergraduate', pg: 'Postgraduate', phd: 'PhD' };

const card = 'rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800';
const chip = (on) =>
  `min-h-11 rounded-full px-4 text-sm font-semibold transition ${
    on
      ? 'bg-emerald-700 text-white dark:bg-emerald-600'
      : 'border border-gray-300 text-gray-700 hover:border-emerald-600 dark:border-gray-600 dark:text-gray-200'
  }`;

const errorText = (error) => error?.response?.data?.message || 'Could not load papers. Please try again.';

/** Loads [url]; what is shown always belongs to the current url. */
const useLoad = (url) => {
  const [state, setState] = useState({ url: null, data: null, error: null });
  useEffect(() => {
    let cancelled = false;
    api
      .get(url)
      .then((res) => !cancelled && setState({ url, data: res.data.data, error: null }))
      .catch((error) => !cancelled && setState({ url, data: null, error: errorText(error) }));
    return () => {
      cancelled = true;
    };
  }, [url]);
  const current = state.url === url;
  return { loading: !current, data: current ? state.data : null, error: current ? state.error : null };
};

const Status = ({ loading, error }) =>
  loading ? (
    <div className="flex justify-center py-16" role="status" aria-label="Loading">
      <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-emerald-600" />
    </div>
  ) : error ? (
    <p className="rounded-xl bg-red-50 p-4 text-red-700 dark:bg-red-900/30 dark:text-red-300">{error}</p>
  ) : null;

const Crumbs = ({ items }) => (
  <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
    {items.map((c, i) => (
      <span key={i} className="flex items-center gap-1">
        {i > 0 && <ChevronRight className="h-4 w-4" aria-hidden />}
        {c.to ? <Link to={c.to} className="hover:text-emerald-700 dark:hover:text-emerald-300">{c.label}</Link> : <span className="text-gray-800 dark:text-gray-200">{c.label}</span>}
      </span>
    ))}
  </nav>
);

// ---- 1. Faculties and their departments --------------------------------------

const FacultyList = () => {
  const { loading, data, error } = useLoad('/api/papers/jmi/faculties');
  const [query, setQuery] = useState('');
  usePageSeo({ ...seoFor('/papers'), breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Course papers', path: '/papers' }] });

  const faculties = useMemo(() => {
    const q = query.toLowerCase();
    return (data?.faculties ?? [])
      .map((f) => ({
        ...f,
        departments: f.name.toLowerCase().includes(q) ? f.departments : f.departments.filter((d) => d.name.toLowerCase().includes(q)),
      }))
      .filter((f) => f.departments.length > 0);
  }, [data, query]);

  return (
    <>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Course papers</h1>
        <p className="mt-2 max-w-2xl text-gray-600 dark:text-gray-300">
          Previous question papers of Jamia Millia Islamia courses: sessionals and end-semester exams. Choose your
          faculty and department, then your programme, semester and subject. Every paper is checked by our team before
          it goes up.
        </p>
      </header>
      <label className="relative mb-6 block max-w-md">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden />
        <span className="sr-only">Search faculties and departments</span>
        <input
          className="min-h-11 w-full rounded-xl border border-gray-300 bg-white py-2 pl-10 pr-3 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          placeholder="Search, e.g. Computer Engineering"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <Status loading={loading} error={error} />
      <div className="grid gap-6 lg:grid-cols-2">
        {faculties.map((f) => (
          <section key={f.id} id={`faculty-${f.id}`} className={card} aria-labelledby={`faculty-title-${f.id}`}>
            <h2 id={`faculty-title-${f.id}`} className="mb-3 flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
              <Building2 className="h-5 w-5 text-emerald-700 dark:text-emerald-300" aria-hidden />
              {f.name}
            </h2>
            <ul className="divide-y divide-gray-100 dark:divide-gray-700">
              {f.departments.map((d) => (
                <li key={d.id}>
                  {d.programmeCount > 0 ? (
                    <Link to={`/papers/department/${d.id}`} className="flex min-h-11 items-center gap-3 py-2 text-gray-800 hover:text-emerald-700 dark:text-gray-100 dark:hover:text-emerald-300">
                      <span className="flex-1">{d.name}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">{d.paperCount} {d.paperCount === 1 ? 'paper' : 'papers'}</span>
                      <ChevronRight className="h-4 w-4 text-gray-400" aria-hidden />
                    </Link>
                  ) : (
                    <div className="flex min-h-11 items-center gap-3 py-2 text-gray-400 dark:text-gray-500">
                      <span className="flex-1">{d.name}</span>
                      <span className="text-xs">Coming soon</span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {!loading && !error && faculties.length === 0 && <p className="text-gray-600 dark:text-gray-300">Nothing matches.</p>}
    </>
  );
};

// ---- 2. A department's programmes ----------------------------------------------

const DepartmentPage = ({ departmentId }) => {
  const { loading, data, error } = useLoad(`/api/papers/departments/${departmentId}`);
  usePageSeo({
    title: data ? `${data.department.name} question papers` : 'Course papers',
    description: data
      ? `${data.department.name}, ${data.faculty.name}, Jamia Millia Islamia: previous question papers of its programmes by semester and subject.`
      : undefined,
    path: `/papers/department/${departmentId}`,
  });

  return (
    <>
      <Crumbs items={[{ label: 'Course papers', to: '/papers' }, { label: data?.faculty.name ?? '…', to: data ? `/papers#faculty-${data.faculty.id}` : undefined }, { label: data?.department.name ?? '…' }]} />
      <Status loading={loading} error={error} />
      {data && (
        <>
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{data.department.name}</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-300">{data.faculty.name}</p>
          </header>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.programmes.map((p) => (
              <Link key={p.id} to={`/papers/programme/${p.id}`} className={`${card} group flex flex-col gap-2 hover:border-emerald-600`}>
                <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">{LEVEL[p.level] ?? p.level}</span>
                <span className="text-lg font-bold text-gray-900 group-hover:text-emerald-700 dark:text-white">{p.name}</span>
                <span className="mt-auto text-sm text-gray-600 dark:text-gray-300">
                  {p.durationTerms} {p.termType === 'annual' ? 'years' : 'semesters'} · {p.paperCount} {p.paperCount === 1 ? 'paper' : 'papers'}
                </span>
              </Link>
            ))}
          </div>
          {data.programmes.length === 0 && <p className="text-gray-600 dark:text-gray-300">No programmes added yet.</p>}
        </>
      )}
    </>
  );
};

// ---- 3. Semesters and subjects ------------------------------------------------

const ProgrammePage = ({ programmeId }) => {
  const { loading, data, error } = useLoad(`/api/papers/programmes/${programmeId}`);
  const [params, setParams] = useSearchParams();
  const programme = data?.programme;
  const firstWithSubjects = data?.terms.find((t) => t.subjects.length)?.term ?? 1;
  const term = Number(params.get('sem')) || firstWithSubjects;
  const current = data?.terms.find((t) => t.term === term);

  usePageSeo({
    title: programme ? `${programme.name} question papers` : 'Course papers',
    description: programme
      ? `${programme.name} (Jamia Millia Islamia) previous question papers by ${termWord(programme).toLowerCase()} and subject: sessionals and end-semester exams.`
      : undefined,
    path: `/papers/programme/${programmeId}`,
    breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Course papers', path: '/papers' }, ...(programme ? [{ name: programme.department.name, path: `/papers/department/${programme.department.id}` }, { name: programme.name, path: `/papers/programme/${programmeId}` }] : [])],
  });

  return (
    <>
      <Crumbs items={[
        { label: 'Course papers', to: '/papers' },
        { label: programme?.faculty?.name ?? '…', to: programme ? `/papers#faculty-${programme.faculty.id}` : undefined },
        { label: programme?.department?.name ?? '…', to: programme ? `/papers/department/${programme.department.id}` : undefined },
        { label: programme?.name ?? '…' },
      ]} />
      <Status loading={loading} error={error} />
      {programme && (
        <>
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{programme.name}</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-300">{programme.department.name} · {programme.faculty.name}</p>
          </header>
          <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={termWord(programme)}>
            {data.terms.map((t) => (
              <button key={t.term} type="button" role="tab" aria-selected={t.term === term} className={chip(t.term === term)}
                onClick={() => setParams({ sem: String(t.term) }, { replace: true })}>
                {termWord(programme)} {t.term}
              </button>
            ))}
          </div>
          {current?.subjects.length ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {current.subjects.map((s) => (
                <Link key={s.id} to={`/papers/programme/${programme.id}/${s.id}`} className={`${card} flex items-center gap-4 hover:border-emerald-600`}>
                  <Layers className="h-6 w-6 flex-shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-gray-900 dark:text-white">{s.title}</span>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {[s.code, s.paperCount ? `${s.paperCount} ${s.paperCount === 1 ? 'paper' : 'papers'}` : 'No papers yet'].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 text-gray-400" aria-hidden />
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-300">Subjects for {termWord(programme).toLowerCase()} {term} have not been added yet.</p>
          )}
        </>
      )}
    </>
  );
};

// ---- 4. One subject's papers ----------------------------------------------------

const SubjectPage = ({ programmeId, subjectId }) => {
  const { loading, data, error } = useLoad(`/api/papers/programmes/${programmeId}/subjects/${subjectId}`);
  const [session, setSession] = useState('all');
  const [exam, setExam] = useState('all');
  const programme = data?.programme;
  const subject = data?.subject;

  usePageSeo({
    title: subject ? `${subject.title} question papers` : 'Course papers',
    description: subject
      ? `${subject.title}${subject.code ? ` (${subject.code})` : ''} previous question papers for ${programme.name}, Jamia Millia Islamia, by session and exam.`
      : undefined,
    path: `/papers/programme/${programmeId}/${subjectId}`,
  });

  const sessions = (data?.sessions ?? []).filter((s) => session === 'all' || s.session === session);
  const examTypes = (data?.examTypes ?? []).filter((e) => exam === 'all' || e.id === Number(exam));

  return (
    <>
      <Crumbs items={[
        { label: 'Course papers', to: '/papers' },
        { label: programme?.department?.name ?? '…', to: programme ? `/papers/department/${programme.department.id}` : undefined },
        { label: programme?.name ?? '…', to: `/papers/programme/${programmeId}${subject ? `?sem=${subject.terms[0]}` : ''}` },
        { label: subject?.title ?? '…' },
      ]} />
      <Status loading={loading} error={error} />
      {subject && (
        <>
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{subject.title}</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-300">
              {[subject.code, programme.name, subject.terms.map((t) => `${termWord(programme)} ${t}`).join(', ')].filter(Boolean).join(' · ')}
            </p>
          </header>

          {data.sessions.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-3">
              <label className="text-sm text-gray-700 dark:text-gray-300">
                <span className="mb-1 block font-medium">Session</span>
                <select className="min-h-11 rounded-xl border border-gray-300 bg-white px-3 dark:border-gray-600 dark:bg-gray-800 dark:text-white" value={session} onChange={(e) => setSession(e.target.value)}>
                  <option value="all">All sessions</option>
                  {data.sessions.map((s) => <option key={s.session} value={s.session}>{s.session}</option>)}
                </select>
              </label>
              <label className="text-sm text-gray-700 dark:text-gray-300">
                <span className="mb-1 block font-medium">Exam</span>
                <select className="min-h-11 rounded-xl border border-gray-300 bg-white px-3 dark:border-gray-600 dark:bg-gray-800 dark:text-white" value={exam} onChange={(e) => setExam(e.target.value)}>
                  <option value="all">All exams</option>
                  {data.examTypes.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
                </select>
              </label>
            </div>
          )}

          {data.sessions.length === 0 && (
            <p className={`${card} text-gray-600 dark:text-gray-300`}>No papers for this subject yet. Check back soon.</p>
          )}

          <div className="space-y-6">
            {sessions.map((s) => (
              <section key={s.session} className={card} aria-labelledby={`session-${s.session}`}>
                <h2 id={`session-${s.session}`} className="mb-3 text-xl font-bold text-gray-900 dark:text-white">{s.session}</h2>
                <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                  {examTypes.map((e) => {
                    const papers = s.papers.filter((p) => p.examTypeId === e.id);
                    return (
                      <li key={e.id} className="flex flex-wrap items-center gap-3 py-3">
                        <span className="min-w-[12rem] flex-1 font-medium text-gray-800 dark:text-gray-100">{e.label}</span>
                        {papers.length === 0 && <span className="text-sm text-gray-400">Not available yet</span>}
                        {papers.map((p, i) => (
                          <span key={p.id} className="flex flex-wrap items-center gap-2">
                            {papers.length > 1 && <span className="text-xs text-gray-500">Set {i + 1}</span>}
                            {p.note && <span className="text-xs text-gray-500">{p.note}</span>}
                            <a href={fileLink(p)} target="_blank" rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800">
                              {p.fileType === 'pdf' ? <FileText className="h-4 w-4" aria-hidden /> : <ImageIcon className="h-4 w-4" aria-hidden />}
                              <Eye className="h-4 w-4" aria-hidden /> View
                            </a>
                            <a href={fileLink(p, true)} rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-sm font-semibold text-gray-700 hover:border-emerald-600 dark:border-gray-600 dark:text-gray-200">
                              <Download className="h-4 w-4" aria-hidden /> Download
                            </a>
                          </span>
                        ))}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
          <Link to={`/papers/programme/${programmeId}?sem=${subject.terms[0]}`} className="mt-8 inline-flex min-h-11 items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-300">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Other subjects
          </Link>
        </>
      )}
    </>
  );
};

/**
 * /papers, /papers/department/:departmentId, /papers/programme/:programmeId
 * and /papers/programme/:programmeId/:subjectId
 */
const Papers = () => {
  const { departmentId, programmeId, subjectId } = useParams();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {subjectId ? (
        <SubjectPage programmeId={programmeId} subjectId={subjectId} />
      ) : programmeId ? (
        <ProgrammePage programmeId={programmeId} />
      ) : departmentId ? (
        <DepartmentPage departmentId={departmentId} />
      ) : (
        <FacultyList />
      )}
    </div>
  );
};

export default Papers;
