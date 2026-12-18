import LoadingSpinner from './LoadingSpinner';
import Pagination from './Pagination';
import SearchBar, { fullName } from './SearchBar';

const TYPE_FILTERS = [
  ['', 'All'],
  ['aspirant', 'Aspirants'],
  ['student', 'Students'],
  ['both', 'Both'],
  ['unset', 'Not chosen'],
];

const TYPE_BADGE = {
  aspirant: ['Aspirant', 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200'],
  student: ['Student', 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200'],
  both: ['Both', 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200'],
};

const UserList = ({ 
  users, 
  loading, 
  currentPage, 
  totalPages, 
  setCurrentPage,
  onDelete,
  search = '',
  onSearch,
  typeFilter = '',
  onTypeFilter,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        User Management
      </h2>

      <SearchBar
        placeholder="Search by name or email..."
        active={search}
        onSearch={onSearch}
      />

      {onTypeFilter && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by student type">
          {TYPE_FILTERS.map(([value, label]) => (
            <button
              key={value || 'all'}
              type="button"
              onClick={() => onTypeFilter(value)}
              aria-pressed={typeFilter === value}
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                typeFilter === value
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <LoadingSpinner message="Loading users..." />
      ) : users.length === 0 ? (
        <p className="py-10 text-center text-gray-600 dark:text-gray-400">
          {search ? `No users match "${search}"` : 'No users found'}
        </p>
      ) : (

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                #
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Email Verified
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Created At
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {users.map((user, idx) => (
              <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {(currentPage - 1) * 10 + (idx + 1)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {fullName(user) || <span className="text-gray-400 dark:text-gray-500">—</span>}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  {user.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    user.isEmailVerified
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {user.isEmailVerified ? 'Verified' : 'Not Verified'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300">
                  {TYPE_BADGE[user.studentType] ? (
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${TYPE_BADGE[user.studentType][1]}`}>
                      {TYPE_BADGE[user.studentType][0]}
                    </span>
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500">—</span>
                  )}
                  {(user.programmeName || user.university) && (
                    <div className="mt-1 max-w-56 truncate text-xs" title={user.programmeName || ''}>
                      {[user.university, user.programmeName, user.yearOfStudy && `Year ${user.yearOfStudy}`].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  {user.studentType !== 'student' && user.targetCourseName && (
                    <div className="mt-1 max-w-56 truncate text-xs" title={user.targetCourseName}>
                      Target: {user.targetCourseName}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => onDelete(user.id)}
                    disabled={loading}
                    className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      <Pagination 
        currentPage={currentPage}
        totalPages={totalPages}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
};

export default UserList;
