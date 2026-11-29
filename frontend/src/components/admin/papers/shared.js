// Shared bits of the admin Course papers pages.

export const card = 'bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6';
export const input =
  'w-full px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm';
export const label = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';
export const button =
  'px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg text-sm disabled:opacity-50';
export const ghost =
  'px-3 py-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline disabled:opacity-50';
export const th = 'text-left px-3 py-2 font-semibold text-gray-600 dark:text-gray-300';
export const td = 'px-3 py-2 text-gray-800 dark:text-gray-200 align-top';

export const errorText = (error) => error.response?.data?.message || error.message || 'Something went wrong';

/** "Semester 3" or "Year 3", by how the programme runs. */
export const termName = (programme, term) =>
  `${programme?.termType === 'annual' ? 'Year' : 'Semester'} ${term}`;

/** The academic session running today, e.g. "2025-26" (sessions start in July). */
export const currentSession = (now = new Date()) => {
  const start = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return `${start}-${String(start + 1).slice(2)}`;
};

/** The last [count] sessions, newest first. */
export const recentSessions = (count = 12) => {
  const [start] = currentSession().split('-').map(Number);
  return Array.from({ length: count }, (_, i) => `${start - i}-${String(start - i + 1).slice(2)}`);
};

/**
 * <option>s for programmes, grouped under their faculty and department, so
 * the long JMI list reads like the university's own structure.
 */
export const programmeGroups = (programmes) => {
  const groups = new Map();
  for (const p of programmes) {
    const key = `${p.facultyName} · ${p.departmentName}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
};

export const LEVEL_NAMES = { school: 'School', diploma: 'Diploma', ug: 'UG', pg: 'PG', phd: 'PhD' };

export const fileSize = (bytes) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const ACCEPT = '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png';
