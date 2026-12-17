import { useState } from 'react';
import { Search } from 'lucide-react';

/**
 * A search box for the admin lists. Calls onSearch with the trimmed text
 * when the form is submitted, and with '' when cleared.
 */
const SearchBar = ({ placeholder = 'Search...', onSearch, active = '' }) => {
  const [text, setText] = useState(active);

  const submit = (e) => {
    e.preventDefault();
    onSearch(text.trim());
  };

  const clear = () => {
    setText('');
    onSearch('');
  };

  return (
    <form onSubmit={submit} className="mb-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-3 flex flex-col sm:flex-row gap-2">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
        />
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg text-sm transition-all shadow-sm"
        >
          Search
        </button>
        {active && (
          <button
            type="button"
            onClick={clear}
            className="px-4 py-2 border border-gray-300 text-gray-700 dark:text-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Clear
          </button>
        )}
      </div>
    </form>
  );
};

/** "First Last" from a user's name fields, or '' when neither is set. */
export const fullName = (user) =>
  [user?.firstName, user?.lastName].map((s) => (s || '').trim()).filter(Boolean).join(' ');

export default SearchBar;
