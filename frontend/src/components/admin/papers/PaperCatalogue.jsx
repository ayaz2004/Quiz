import { useState } from 'react';
import PropTypes from 'prop-types';
import { saveDepartment, saveExamType, saveFaculty, saveProgramme, saveSubject, saveUniversity } from '../../../utils/adminApi';
import { LEVEL_NAMES, button, card, errorText, ghost, input, label, programmeGroups, td, th, termName } from './shared';

const Section = ({ title, hint, children, action }) => (
  <div className={card}>
    <div className="flex flex-wrap items-start gap-3 mb-4">
      <div className="flex-1 min-w-0">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
        {hint && <p className="text-sm text-gray-500 dark:text-gray-400">{hint}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

Section.propTypes = { title: PropTypes.string, hint: PropTypes.string, children: PropTypes.node, action: PropTypes.node };

const Active = ({ value }) => (
  <span className={value ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-400'}>{value ? 'Active' : 'Hidden'}</span>
);

Active.propTypes = { value: PropTypes.bool };

/**
 * Universities, exam types, faculties and departments, programmes and
 * subjects: Faculty -> Department -> Programme -> Semester -> Subject.
 * Everything students browse by is set up here before papers are added.
 */
const PaperCatalogue = ({ catalogue, onChanged, onSuccess, onError }) => {
  const { universities, university, faculties, programmes, subjects, examTypes, levels, termTypes } = catalogue;
  const [facForm, setFacForm] = useState(null);
  const [depForm, setDepForm] = useState(null);
  const [uniForm, setUniForm] = useState(null);
  const [examForm, setExamForm] = useState(null);
  const [progForm, setProgForm] = useState(null);
  const [subjForm, setSubjForm] = useState(null);
  const [subjFilter, setSubjFilter] = useState({ programmeId: '', term: '' });
  const [busy, setBusy] = useState(false);

  const run = async (save, item, done, what) => {
    try {
      setBusy(true);
      await save(item);
      onSuccess(`${what}: saved`);
      done(null);
      onChanged();
    } catch (error) {
      onError(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  const progById = new Map(programmes.map((p) => [p.id, p]));
  const shownSubjects = subjects.filter((s) =>
    !subjFilter.programmeId
      ? true
      : s.links.some((l) => l.programmeId === Number(subjFilter.programmeId) && (!subjFilter.term || l.term === Number(subjFilter.term)))
  );
  const filterProg = progById.get(Number(subjFilter.programmeId));

  return (
    <div className="space-y-6">
      <Section
        title="Universities"
        hint="Only active universities are shown to students."
        action={<button type="button" className={ghost} onClick={() => setUniForm({ code: '', name: '', isActive: false })}>Add university</button>}
      >
        <table className="w-full text-sm">
          <thead><tr><th className={th}>Code</th><th className={th}>Name</th><th className={th}>Status</th><th className={th}></th></tr></thead>
          <tbody>
            {universities.map((u) => (
              <tr key={u.id} className="border-t border-gray-100 dark:border-gray-700">
                <td className={td}>{u.code}</td><td className={td}>{u.name}</td><td className={td}><Active value={u.isActive} /></td>
                <td className={`${td} text-right`}><button type="button" className={ghost} onClick={() => setUniForm(u)}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {uniForm && (
          <form className="grid md:grid-cols-4 gap-3 mt-4 items-end" onSubmit={(e) => { e.preventDefault(); run(saveUniversity, uniForm, setUniForm, uniForm.name); }}>
            <div><label className={label}>Code</label><input className={input} value={uniForm.code} placeholder="amu" onChange={(e) => setUniForm({ ...uniForm, code: e.target.value })} required /></div>
            <div className="md:col-span-2"><label className={label}>Name</label><input className={input} value={uniForm.name} onChange={(e) => setUniForm({ ...uniForm, name: e.target.value })} required /></div>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"><input type="checkbox" checked={uniForm.isActive} onChange={(e) => setUniForm({ ...uniForm, isActive: e.target.checked })} />Active</label>
            <div className="md:col-span-4 flex gap-3"><button className={button} disabled={busy}>Save</button><button type="button" className={ghost} onClick={() => setUniForm(null)}>Cancel</button></div>
          </form>
        )}
      </Section>

      <Section
        title={`Exam types at ${university.name}`}
        hint="The choices on the upload form, in this order. Programmes pick which of these they use."
        action={<button type="button" className={ghost} onClick={() => setExamForm({ universityId: university.id, label: '', displayOrder: examTypes.length + 1, isActive: true })}>Add exam type</button>}
      >
        <table className="w-full text-sm">
          <thead><tr><th className={th}>Order</th><th className={th}>Label</th><th className={th}>Status</th><th className={th}></th></tr></thead>
          <tbody>
            {examTypes.map((e) => (
              <tr key={e.id} className="border-t border-gray-100 dark:border-gray-700">
                <td className={td}>{e.displayOrder}</td><td className={td}>{e.label}</td><td className={td}><Active value={e.isActive} /></td>
                <td className={`${td} text-right`}><button type="button" className={ghost} onClick={() => setExamForm(e)}>Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {examForm && (
          <form className="grid md:grid-cols-4 gap-3 mt-4 items-end" onSubmit={(e) => { e.preventDefault(); run(saveExamType, examForm, setExamForm, examForm.label); }}>
            <div className="md:col-span-2"><label className={label}>Label shown to students</label><input className={input} value={examForm.label} placeholder="Sessional 1 / Mid-term 1" onChange={(e) => setExamForm({ ...examForm, label: e.target.value })} required /></div>
            <div><label className={label}>Order</label><input type="number" className={input} value={examForm.displayOrder} onChange={(e) => setExamForm({ ...examForm, displayOrder: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300"><input type="checkbox" checked={examForm.isActive} onChange={(e) => setExamForm({ ...examForm, isActive: e.target.checked })} />Active</label>
            <div className="md:col-span-4 flex gap-3"><button className={button} disabled={busy}>Save</button><button type="button" className={ghost} onClick={() => setExamForm(null)}>Cancel</button></div>
          </form>
        )}
      </Section>

      <Section
        title="Faculties and departments"
        hint="How the university is organised. Students pick a faculty, then a department, then a programme."
        action={<button type="button" className={ghost} onClick={() => setFacForm({ universityId: university.id, name: '', displayOrder: faculties.length + 1, isActive: true })}>Add faculty</button>}
      >
        {facForm && (
          <form className="grid md:grid-cols-6 gap-3 mb-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 items-end" onSubmit={(e) => { e.preventDefault(); run(saveFaculty, facForm, setFacForm, facForm.name); }}>
            <div className="md:col-span-3"><label className={label}>Faculty name</label><input className={input} value={facForm.name} placeholder="Faculty of Engineering and Technology" onChange={(e) => setFacForm({ ...facForm, name: e.target.value })} required /></div>
            <div><label className={label}>Order</label><input type="number" className={input} value={facForm.displayOrder} onChange={(e) => setFacForm({ ...facForm, displayOrder: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 pb-2"><input type="checkbox" checked={facForm.isActive} onChange={(e) => setFacForm({ ...facForm, isActive: e.target.checked })} />Shown</label>
            <div className="flex gap-3"><button className={button} disabled={busy}>Save</button><button type="button" className={ghost} onClick={() => setFacForm(null)}>Cancel</button></div>
          </form>
        )}
        {depForm && (
          <form className="grid md:grid-cols-6 gap-3 mb-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40 items-end" onSubmit={(e) => { e.preventDefault(); run(saveDepartment, depForm, setDepForm, depForm.name); }}>
            <div className="md:col-span-2"><label className={label}>Faculty</label>
              <select className={input} value={depForm.facultyId} onChange={(e) => setDepForm({ ...depForm, facultyId: Number(e.target.value) })}>
                {faculties.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2"><label className={label}>Department name</label><input className={input} value={depForm.name} placeholder="Department of Computer Engineering" onChange={(e) => setDepForm({ ...depForm, name: e.target.value })} required /></div>
            <div><label className={label}>Order</label><input type="number" className={input} value={depForm.displayOrder} onChange={(e) => setDepForm({ ...depForm, displayOrder: e.target.value })} /></div>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 pb-2"><input type="checkbox" checked={depForm.isActive} onChange={(e) => setDepForm({ ...depForm, isActive: e.target.checked })} />Shown</label>
            <div className="md:col-span-6 flex gap-3"><button className={button} disabled={busy}>Save</button><button type="button" className={ghost} onClick={() => setDepForm(null)}>Cancel</button></div>
          </form>
        )}
        <div className="grid lg:grid-cols-2 gap-4">
          {faculties.map((f) => (
            <div key={f.id} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-start gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white">{f.name}</p>
                  {!f.isActive && <p className="text-xs text-gray-400">Hidden from students</p>}
                </div>
                <button type="button" className={ghost} onClick={() => setFacForm(f)}>Edit</button>
              </div>
              <ul className="text-sm space-y-1">
                {f.departments.map((d) => (
                  <li key={d.id} className="flex items-center gap-2">
                    <span className={`flex-1 ${d.isActive ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 line-through'}`}>{d.name}</span>
                    <span className="text-xs text-gray-500">{d.programmeCount} {d.programmeCount === 1 ? 'programme' : 'programmes'}</span>
                    <button type="button" className="text-xs font-semibold text-emerald-700 dark:text-emerald-400" onClick={() => setDepForm({ ...d })}>Edit</button>
                  </li>
                ))}
                {f.departments.length === 0 && <li className="text-gray-400">No departments yet</li>}
              </ul>
              <button type="button" className={`${ghost} mt-2 !px-0`} onClick={() => setDepForm({ facultyId: f.id, name: '', displayOrder: f.departments.length + 1, isActive: true })}>Add department</button>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title="Programmes"
        hint="Degrees such as B.Tech Computer Engineering, each run by a department. Annual programmes (B.Arch, BDS) count years instead of semesters."
        action={<button type="button" className={ghost} onClick={() => setProgForm({ universityId: university.id, departmentId: '', name: '', level: 'ug', termType: 'semester', durationTerms: 8, isActive: true, examTypeIds: [] })}>Add programme</button>}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Programme</th><th className={th}>Level</th><th className={th}>Runs</th><th className={th}>Exam types</th><th className={th}>Papers</th><th className={th}>Status</th><th className={th}></th></tr></thead>
            <tbody>
              {programmes.map((p) => (
                <tr key={p.id} className="border-t border-gray-100 dark:border-gray-700">
                  <td className={td}><div className="font-medium">{p.name}</div><div className="text-xs text-gray-500">{p.departmentName} · {p.facultyName}</div></td>
                  <td className={td}>{LEVEL_NAMES[p.level] ?? p.level}</td>
                  <td className={td}>{p.durationTerms} {p.termType === 'annual' ? 'years' : 'semesters'}</td>
                  <td className={td}>{examTypes.filter((e) => p.examTypeIds.includes(e.id)).map((e) => e.label).join(', ') || '—'}</td>
                  <td className={td}>{p.paperCount}</td>
                  <td className={td}><Active value={p.isActive} /></td>
                  <td className={`${td} text-right`}><button type="button" className={ghost} onClick={() => setProgForm({ ...p })}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {progForm && (
          <form className="grid md:grid-cols-6 gap-3 mt-4" onSubmit={(e) => { e.preventDefault(); run(saveProgramme, progForm, setProgForm, progForm.name); }}>
            <div className="md:col-span-3"><label className={label}>Name</label><input className={input} value={progForm.name} placeholder="B.Tech Computer Engineering" onChange={(e) => setProgForm({ ...progForm, name: e.target.value })} required /></div>
            <div className="md:col-span-3"><label className={label}>Department</label>
              <select className={input} value={progForm.departmentId} required onChange={(e) => setProgForm({ ...progForm, departmentId: Number(e.target.value) })}>
                <option value="">Choose the department that runs it</option>
                {faculties.map((f) => (
                  <optgroup key={f.id} label={f.name}>
                    {f.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
            <div><label className={label}>Level</label><select className={input} value={progForm.level} onChange={(e) => setProgForm({ ...progForm, level: e.target.value })}>{levels.map((l) => <option key={l} value={l}>{LEVEL_NAMES[l] ?? l}</option>)}</select></div>
            <div><label className={label}>Runs by</label><select className={input} value={progForm.termType} onChange={(e) => setProgForm({ ...progForm, termType: e.target.value })}>{termTypes.map((t) => <option key={t} value={t}>{t}</option>)}</select></div>
            <div><label className={label}>{progForm.termType === 'annual' ? 'Years' : 'Semesters'}</label><input type="number" min="1" max="14" className={input} value={progForm.durationTerms} onChange={(e) => setProgForm({ ...progForm, durationTerms: e.target.value })} required /></div>
            <div className="md:col-span-6">
              <span className={label}>Exam types this programme has</span>
              <div className="flex flex-wrap gap-4">
                {examTypes.map((e) => (
                  <label key={e.id} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <input type="checkbox" checked={progForm.examTypeIds.includes(e.id)}
                      onChange={(ev) => setProgForm({ ...progForm, examTypeIds: ev.target.checked ? [...progForm.examTypeIds, e.id] : progForm.examTypeIds.filter((x) => x !== e.id) })} />
                    {e.label}
                  </label>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300 md:col-span-6"><input type="checkbox" checked={progForm.isActive} onChange={(e) => setProgForm({ ...progForm, isActive: e.target.checked })} />Shown to students</label>
            <div className="md:col-span-6 flex gap-3"><button className={button} disabled={busy}>Save</button><button type="button" className={ghost} onClick={() => setProgForm(null)}>Cancel</button></div>
          </form>
        )}
      </Section>

      <Section
        title="Subjects"
        hint="A subject is one course. Add where it is taught (programme and semester); branches can share a subject. Course codes may repeat, so pick by title."
        action={<button type="button" className={ghost} onClick={() => setSubjForm({ universityId: university.id, code: '', title: '', isActive: true, links: subjFilter.programmeId ? [{ programmeId: Number(subjFilter.programmeId), term: Number(subjFilter.term) || 1 }] : [] })}>Add subject</button>}
      >
        <div className="flex flex-wrap gap-3 mb-4">
          <select className={`${input} !w-72`} value={subjFilter.programmeId} onChange={(e) => setSubjFilter({ programmeId: e.target.value, term: '' })}>
            <option value="">All programmes</option>
            {programmeGroups(programmes).map(([group, list]) => (
              <optgroup key={group} label={group}>{list.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
            ))}
          </select>
          {filterProg && (
            <select className={`${input} !w-48`} value={subjFilter.term} onChange={(e) => setSubjFilter({ ...subjFilter, term: e.target.value })}>
              <option value="">Every {filterProg.termType === 'annual' ? 'year' : 'semester'}</option>
              {Array.from({ length: filterProg.durationTerms }, (_, i) => <option key={i + 1} value={i + 1}>{termName(filterProg, i + 1)}</option>)}
            </select>
          )}
        </div>
        {subjForm && (
          <form className="grid md:grid-cols-6 gap-3 mb-6 p-4 rounded-xl bg-gray-50 dark:bg-gray-900/40" onSubmit={(e) => { e.preventDefault(); run(saveSubject, subjForm, setSubjForm, subjForm.title); }}>
            <div><label className={label}>Code</label><input className={input} value={subjForm.code ?? ''} placeholder="CEN-301" onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })} /></div>
            <div className="md:col-span-4"><label className={label}>Title</label><input className={input} value={subjForm.title} onChange={(e) => setSubjForm({ ...subjForm, title: e.target.value })} required /></div>
            <label className="flex items-end gap-2 text-sm text-gray-700 dark:text-gray-300 pb-2"><input type="checkbox" checked={subjForm.isActive} onChange={(e) => setSubjForm({ ...subjForm, isActive: e.target.checked })} />Active</label>
            <div className="md:col-span-6 space-y-2">
              <span className={label}>Taught in</span>
              {subjForm.links.map((l, i) => {
                const prog = progById.get(Number(l.programmeId));
                const setLink = (patch) => setSubjForm({ ...subjForm, links: subjForm.links.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                return (
                  <div key={i} className="flex flex-wrap gap-3 items-center">
                    <select className={`${input} !w-72`} value={l.programmeId} onChange={(e) => setLink({ programmeId: Number(e.target.value), term: 1 })}>
                      {programmeGroups(programmes).map(([group, list]) => (
                        <optgroup key={group} label={group}>{list.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
                      ))}
                    </select>
                    <select className={`${input} !w-40`} value={l.term} onChange={(e) => setLink({ term: Number(e.target.value) })}>
                      {Array.from({ length: prog?.durationTerms ?? 8 }, (_, k) => <option key={k + 1} value={k + 1}>{termName(prog, k + 1)}</option>)}
                    </select>
                    <button type="button" className="text-sm text-red-600" onClick={() => setSubjForm({ ...subjForm, links: subjForm.links.filter((_, j) => j !== i) })}>Remove</button>
                  </div>
                );
              })}
              {programmes.length > 0 && (
                <button type="button" className={ghost} onClick={() => setSubjForm({ ...subjForm, links: [...subjForm.links, { programmeId: programmes[0].id, term: 1 }] })}>Add programme and semester</button>
              )}
            </div>
            <div className="md:col-span-6 flex gap-3"><button className={button} disabled={busy}>Save</button><button type="button" className={ghost} onClick={() => setSubjForm(null)}>Cancel</button></div>
          </form>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr><th className={th}>Code</th><th className={th}>Title</th><th className={th}>Taught in</th><th className={th}>Papers</th><th className={th}>Status</th><th className={th}></th></tr></thead>
            <tbody>
              {shownSubjects.map((s) => (
                <tr key={s.id} className="border-t border-gray-100 dark:border-gray-700">
                  <td className={td}>{s.code || '—'}</td>
                  <td className={`${td} font-medium`}>{s.title}</td>
                  <td className={td}>{s.links.map((l) => `${progById.get(l.programmeId)?.name ?? '?'}, ${termName(progById.get(l.programmeId), l.term)}`).join('; ') || '—'}</td>
                  <td className={td}>{s.paperCount}</td>
                  <td className={td}><Active value={s.isActive} /></td>
                  <td className={`${td} text-right`}><button type="button" className={ghost} onClick={() => setSubjForm({ ...s })}>Edit</button></td>
                </tr>
              ))}
              {shownSubjects.length === 0 && (
                <tr><td className={`${td} text-gray-500`} colSpan={6}>No subjects here yet. Add the subjects of each semester before uploading papers.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
};

PaperCatalogue.propTypes = {
  catalogue: PropTypes.object.isRequired,
  onChanged: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default PaperCatalogue;
