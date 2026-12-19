import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import StudentTypeForm from '../components/StudentTypeForm';
import useStudentType from '../hooks/useStudentType';
import usePageSeo from '../hooks/usePageSeo';
import { displayName } from '../utils/userName';
import { useAuth } from '../context/AuthContext';

/** Only same-site paths, so ?next= can't send the user to another site. */
const safeNext = (value) => (value && value.startsWith('/') && !value.startsWith('//') ? value : '/');

/**
 * One-time onboarding: "What brings you to Unistia?". New users land here
 * after their first sign-in, existing members on their next sign-in. Once
 * saved it is never asked again; it can be changed later in Profile.
 */
const Welcome = () => {
  usePageSeo({ title: 'Welcome | Unistia', path: '/welcome' });
  const { user } = useAuth();
  const { type, loading, save } = useStudentType();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));

  if (loading) {
    return <div className="min-h-[40vh] flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">Loading...</div>;
  }
  // Already chosen (or answered in the app): nothing to ask.
  if (type) return <Navigate to={next} replace />;

  const name = displayName(user);

  return (
    <div className="mx-auto max-w-3xl py-4 sm:py-10">
      <div className="rounded-3xl border border-emerald-300/60 bg-white p-5 shadow-xl dark:border-emerald-400/20 dark:bg-gray-800 sm:p-8">
        <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          Welcome{name ? `, ${name}` : ''}
        </p>
        <h1 className="mt-1 text-2xl font-black text-gray-900 dark:text-white sm:text-3xl">What brings you to Unistia?</h1>
        <p className="mb-6 mt-2 text-sm text-gray-600 dark:text-gray-300">
          We ask this once, so the website and the app show the tools for you. You can change it later in your profile.
        </p>
        <StudentTypeForm
          onSave={async (t) => {
            await save(t);
            navigate(next, { replace: true });
          }}
          submitLabel="Continue"
        />
      </div>
    </div>
  );
};

export default Welcome;
