import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { listAdminPapers, replacePaperFile, updatePaper } from '../../../utils/adminApi';
import {
  ACCEPT, MAX_FILE_BYTES, button, card, errorText, fileSize, ghost, input, programmeGroups, recentSessions, td, th, termName,
} from './shared';

/** Find, edit, replace the file of, unpublish or republish papers. */
const ManagePapers = ({ catalogue, refreshKey, onSuccess, onError }) => {
  const { university, programmes, subjects, examTypes } = catalogue;
  const [filter, setFilter] = useState({ programmeId: '', status: '', session: '', search: '' });
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ papers: [], total: 0, pages: 0 });
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const res = await listAdminPapers({ university: university.code, ...filter, page });
      setData(res.data);
    } catch (error) {
      onError(errorText(error));
    }
  };

  useEffect(() => {
    load();
  }, [university.code, filter.programmeId, filter.status, filter.session, filter.search, page, refreshKey]);

  const act = async (action, message) => {
    try {
      setBusy(true);
      await action();
      onSuccess(message);
      setEditing(null);
      load();
    } catch (error) {
      onError(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const replace = (paper, file) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) return onError(`${file.name} is ${fileSize(file.size)}. The limit is 10 MB.`);
    act(() => replacePaperFile(paper.id, file), `File replaced: ${paper.subject.title}, ${paper.session}`);
  };

  const editProg = programmes.find((p) => p.id === Number(editing?.programmeId));
  const editSubjects = subjects.filter((s) => s.links.some((l) => l.programmeId === Number(editing?.programmeId) && l.term === Number(editing?.term)));

  return (
    <div className={`${card} space-y-4`}>
      <div className="flex flex-wrap gap-3 items-center">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex-1">{data.total} papers</h3>
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); setFilter({ ...filter, search: searchText.trim() }); }}>
          <input
            type="search"
            className={`${input} !w-56`}
            placeholder="Search subject code or title"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              if (!e.target.value && filter.search) { setPage(1); setFilter({ ...filter, search: '' }); }
            }}
          />
        </form>
        <select className={`${input} !w-64`} value={filter.programmeId} onChange={(e) => { setPage(1); setFilter({ ...filter, programmeId: e.target.value }); }}>
          <option value="">All programmes</option>
          {programmeGroups(programmes).map(([group, list]) => (
            <optgroup key={group} label={group}>{list.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
          ))}
        </select>
        <select className={`${input} !w-36`} value={filter.session} onChange={(e) => { setPage(1); setFilter({ ...filter, session: e.target.value }); }}>
          <option value="">Any session</option>
          {recentSessions().map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className={`${input} !w-40`} value={filter.status} onChange={(e) => { setPage(1); setFilter({ ...filter, status: e.target.value }); }}>
          <option value="">Any status</option>
          <option value="published">Published</option>
          <option value="unpublished">Unpublished</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr><th className={th}>Subject</th><th className={th}>Programme</th><th className={th}>Session</th><th className={th}>Exam</th><th className={th}>File</th><th className={th}>Added</th><th className={th}>Status</th><th className={th}></th></tr>
          </thead>
          <tbody>
            {data.papers.map((p) => (
              <tr key={p.id} className="border-t border-gray-100 dark:border-gray-700">
                <td className={td}><div className="font-medium">{p.subject.title}</div><div className="text-xs text-gray-500">{p.subject.code}</div></td>
                <td className={td}>{p.programme.name}<div className="text-xs text-gray-500">{termName(programmes.find((x) => x.id === p.programmeId), p.term)}</div></td>
                <td className={td}>{p.session}</td>
                <td className={td}>{p.examType.label}{p.note && <div className="text-xs text-gray-500">{p.note}</div>}</td>
                <td className={td}><a href={p.viewUrl} target="_blank" rel="noreferrer" className={ghost}>View {p.fileType.toUpperCase()}</a><div className="text-xs text-gray-500">{fileSize(p.fileSize)}</div></td>
                <td className={td}>{new Date(p.createdAt).toLocaleDateString('en-IN')}<div className="text-xs text-gray-500">{p.uploadedBy?.email}</div></td>
                <td className={td}>
                  <span className={p.status === 'published' ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-400'}>{p.status === 'published' ? 'Published' : 'Unpublished'}</span>
                </td>
                <td className={`${td} whitespace-nowrap text-right`}>
                  <button type="button" className={ghost} onClick={() => setEditing({ id: p.id, programmeId: p.programmeId, term: p.term, subjectId: p.subjectId, examTypeId: p.examTypeId, session: p.session, note: p.note ?? '' })}>Edit</button>
                  <label className={`${ghost} cursor-pointer`}>
                    Replace file
                    <input type="file" accept={ACCEPT} className="hidden" onChange={(e) => { replace(p, e.target.files?.[0]); e.target.value = ''; }} />
                  </label>
                  {p.status === 'published' ? (
                    <button type="button" className="px-3 py-1.5 text-sm font-semibold text-red-600" disabled={busy}
                      onClick={() => act(() => updatePaper(p.id, { status: 'unpublished' }), `Unpublished: ${p.subject.title}, ${p.session}`)}>Unpublish</button>
                  ) : (
                    <button type="button" className={ghost} disabled={busy}
                      onClick={() => act(() => updatePaper(p.id, { status: 'published' }), `Published again: ${p.subject.title}, ${p.session}`)}>Republish</button>
                  )}
                </td>
              </tr>
            ))}
            {data.papers.length === 0 && <tr><td className={`${td} text-gray-500`} colSpan={8}>No papers match.</td></tr>}
          </tbody>
        </table>
      </div>

      {data.pages > 1 && (
        <div className="flex items-center gap-3 text-sm">
          <button type="button" className={ghost} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="text-gray-500">Page {page} of {data.pages}</span>
          <button type="button" className={ghost} disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}

      {editing && (
        <form className="grid md:grid-cols-3 gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40"
          onSubmit={(e) => { e.preventDefault(); const { id, ...fields } = editing; act(() => updatePaper(id, fields), 'Paper saved'); }}>
          <h4 className="md:col-span-3 font-semibold text-gray-900 dark:text-white">Edit paper details</h4>
          <select className={input} value={editing.programmeId} onChange={(e) => setEditing({ ...editing, programmeId: e.target.value, term: 1, subjectId: '', examTypeId: '' })}>
            {programmes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select className={input} value={editing.term} onChange={(e) => setEditing({ ...editing, term: e.target.value, subjectId: '' })}>
            {Array.from({ length: editProg?.durationTerms ?? 8 }, (_, i) => <option key={i + 1} value={i + 1}>{termName(editProg, i + 1)}</option>)}
          </select>
          <select className={input} value={editing.subjectId} onChange={(e) => setEditing({ ...editing, subjectId: e.target.value })} required>
            <option value="">Choose a subject</option>
            {editSubjects.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
          <select className={input} value={editing.session} onChange={(e) => setEditing({ ...editing, session: e.target.value })}>
            {[...new Set([editing.session, ...recentSessions()])].map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className={input} value={editing.examTypeId} onChange={(e) => setEditing({ ...editing, examTypeId: e.target.value })} required>
            <option value="">Choose an exam</option>
            {examTypes.filter((x) => editProg?.examTypeIds.includes(x.id)).map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select>
          <input className={input} value={editing.note} maxLength={300} placeholder="Note (optional)" onChange={(e) => setEditing({ ...editing, note: e.target.value })} />
          <div className="md:col-span-3 flex gap-3">
            <button type="submit" className={button} disabled={busy}>Save</button>
            <button type="button" className={ghost} onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
};

ManagePapers.propTypes = {
  catalogue: PropTypes.object.isRequired,
  refreshKey: PropTypes.number,
  onSuccess: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default ManagePapers;
