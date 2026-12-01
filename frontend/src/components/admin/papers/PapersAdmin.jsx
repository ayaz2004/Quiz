import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { getPaperCatalogue } from '../../../utils/adminApi';
import AddPaper from './AddPaper';
import ManagePapers from './ManagePapers';
import PaperCatalogue from './PaperCatalogue';
import { errorText } from './shared';

const TABS = [
  { id: 'add', label: 'Add paper' },
  { id: 'manage', label: 'Manage papers' },
  { id: 'catalogue', label: 'Catalogue setup' },
];

/** University exam papers: only admins add and manage them. */
const PapersAdmin = ({ onSuccess, onError }) => {
  const [catalogue, setCatalogue] = useState(null);
  const [universityCode, setUniversityCode] = useState('');
  const [tab, setTab] = useState('add');
  const [refreshKey, setRefreshKey] = useState(0);

  const load = async (code = universityCode) => {
    try {
      const res = await getPaperCatalogue(code);
      setCatalogue(res.data);
      if (res.data.university) setUniversityCode(res.data.university.code);
    } catch (error) {
      onError(errorText(error));
    }
  };

  useEffect(() => {
    getPaperCatalogue('')
      .then((res) => {
        setCatalogue(res.data);
        if (res.data.university) setUniversityCode(res.data.university.code);
      })
      .catch((error) => onError(errorText(error)));
  }, []);

  if (!catalogue) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Course papers</h2>
          <p className="text-gray-600 dark:text-gray-400">
            University exam papers students can browse by programme, semester, subject, session and exam.
          </p>
        </div>
        <select
          className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
          value={universityCode}
          onChange={(e) => { setUniversityCode(e.target.value); load(e.target.value); }}
          aria-label="University"
        >
          {catalogue.universities.map((u) => (
            <option key={u.code} value={u.code}>{u.name}{u.isActive ? '' : ' (hidden)'}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px ${
              tab === t.id
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {catalogue.university && tab === 'add' && (
        <AddPaper
          catalogue={catalogue}
          onUploaded={() => { setRefreshKey((k) => k + 1); load(); }}
          onSuccess={onSuccess}
          onError={onError}
        />
      )}
      {catalogue.university && tab === 'manage' && (
        <ManagePapers catalogue={catalogue} refreshKey={refreshKey} onSuccess={onSuccess} onError={onError} />
      )}
      {catalogue.university && tab === 'catalogue' && (
        <PaperCatalogue catalogue={catalogue} onChanged={() => load()} onSuccess={onSuccess} onError={onError} />
      )}
    </div>
  );
};

PapersAdmin.propTypes = {
  onSuccess: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
};

export default PapersAdmin;
