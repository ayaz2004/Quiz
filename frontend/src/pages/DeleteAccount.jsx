import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import usePageSeo from '../hooks/usePageSeo';
import { seoFor } from '../config/seoPages';
import { PRIVACY_EMAIL, SITE_NAME } from '../config/site';

const API_URL = import.meta.env.VITE_API_URL;

// What deleting removes. Matches the app's delete screen and the privacy policy.
const DELETED = [
  'Your account, name, email and profile photo',
  'Your study profile (target exam, university, programme and year)',
  'Test attempts, answers, practice history and bookmarks',
  'Tracked results and the questions you asked',
  'Your attendance backup',
];

// The page Google Play links to for account deletion. Signed-in users can
// delete here; everyone else is told how to do it in the app or by email.
const DeleteAccount = () => {
  usePageSeo(seoFor('/delete-account'));
  const { isDark } = useTheme();
  const { user, isAuthenticated, loading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState({ busy: false, error: '', done: false });

  const card = `rounded-3xl shadow-xl p-8 md:p-10 mb-6 ${
    isDark ? 'bg-gray-800 border border-gray-700 text-gray-300' : 'bg-white border border-gray-200 text-gray-700'
  }`;
  const heading = `text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`;

  const onDelete = async (e) => {
    e.preventDefault();
    if (!password || !confirmed || status.busy) return;
    setStatus({ busy: true, error: '', done: false });
    try {
      // Plain axios, not utils/api: a wrong password is a 401, and that
      // instance sends every 401 to the sign-in page.
      await axios.delete(`${API_URL}/api/users/me`, { data: { password }, withCredentials: true });
      setStatus({ busy: false, error: '', done: true });
    } catch (err) {
      const message =
        err.response?.status === 401
          ? 'That password is not correct.'
          : err.response?.data?.message || 'Could not delete your account. Please try again.';
      setStatus({ busy: false, error: message, done: false });
    }
  };

  if (status.done) {
    return (
      <div className={`min-h-screen py-12 px-4 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="max-w-3xl mx-auto">
          <div className={card}>
            <h1 className={heading}>Your account has been deleted</h1>
            <p className="mb-6">All your {SITE_NAME} data has been removed. Thank you for using {SITE_NAME}.</p>
            <a href="/" className="inline-flex px-6 py-3 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white">
              Back to home
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-3xl mx-auto">
        <div className={card}>
          <h1 className={`text-4xl font-black mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Delete your {SITE_NAME} account
          </h1>
          <p className="leading-relaxed">
            You can delete your {SITE_NAME} account and all of its data at any time, from the app, from this
            page or by email. Deletion is permanent and happens straight away.
          </p>
        </div>

        <div className={card}>
          <h2 className={heading}>What gets deleted</h2>
          <ul className="list-disc list-inside space-y-2 mb-4">
            {DELETED.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className="leading-relaxed">
            Nothing is kept on our servers after deletion. Crash reports and usage analytics held by Google Firebase
            are removed automatically after their retention period (at most 14 months).
          </p>
        </div>

        <div className={card}>
          <h2 className={heading}>Delete here</h2>
          {loading ? (
            <p>Checking whether you are signed in...</p>
          ) : isAuthenticated ? (
            <form onSubmit={onDelete} className="space-y-4">
              <p>
                Signed in as <strong>{user?.email}</strong>. Enter your password to confirm.
              </p>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className={`w-full px-4 py-3 rounded-xl border ${
                  isDark ? 'bg-gray-900 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-1"
                />
                <span>I understand that my data will be deleted permanently.</span>
              </label>
              {status.error && <p className="text-red-600 dark:text-red-400">{status.error}</p>}
              <button
                type="submit"
                disabled={!password || !confirmed || status.busy}
                className="px-6 py-3 rounded-xl font-semibold bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {status.busy ? 'Deleting...' : 'Delete my account'}
              </button>
            </form>
          ) : (
            <p className="leading-relaxed">
              <Link to="/signin" className="text-blue-600 dark:text-blue-400 underline">Sign in</Link>, then come
              back to this page (unistia.com/delete-account) to delete your account here.
            </p>
          )}
        </div>

        <div className={card}>
          <h2 className={heading}>Other ways</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>In the {SITE_NAME} app: open <strong>Me</strong>, then <strong>Delete account</strong>.</li>
            <li>
              By email: write to{' '}
              <a href={`mailto:${PRIVACY_EMAIL}?subject=Delete my account`} className="text-blue-600 dark:text-blue-400 underline">
                {PRIVACY_EMAIL}
              </a>{' '}
              from the email address on your account. We delete it within 7 days and reply to confirm.
            </li>
          </ul>
          <p className="mt-4">
            See our <Link to="/privacy" className="text-blue-600 dark:text-blue-400 underline">privacy policy</Link> for
            more about your data.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DeleteAccount;
