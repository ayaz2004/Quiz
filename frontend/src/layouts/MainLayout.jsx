import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileTabBar from '../components/MobileTabBar';
import { useRouteSeoDefaults } from '../hooks/usePageSeo';
import { useAuth } from '../context/AuthContext';
import useStudentType from '../hooks/useStudentType';

// Pages a user without a section can still open: onboarding itself, the
// account pages, legal pages, and a quiz already in progress.
const ONBOARDING_EXEMPT = ['/welcome', '/signin', '/signup', '/verify-email', '/forgot-password', '/reset-password', '/terms', '/privacy', '/quiz/'];

const MainLayout = () => {
  const location = useLocation();
  useRouteSeoDefaults(location.pathname);
  const isQuizPage = location.pathname.startsWith('/quiz/') && !location.pathname.includes('/result');
  const { user } = useAuth();
  const { needsChoice } = useStudentType();
  const isWelcome = location.pathname === '/welcome';

  // Signed in but never said who they are (new sign-ups and existing
  // members alike): ask once on /welcome, then come back here.
  if (needsChoice && !user?.isAdmin && !ONBOARDING_EXEMPT.some((p) => location.pathname.startsWith(p))) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/welcome?next=${next}`} replace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {!isQuizPage && <Header />}
      <main className="flex-grow container mx-auto px-4 py-6 md:py-8">
        <Outlet />
      </main>
      {/* Room for the phone tab bar under the footer. */}
      {!isQuizPage && (
        <div className="pb-20 lg:pb-0">
          <Footer />
        </div>
      )}
      {!isQuizPage && !isWelcome && <MobileTabBar />}
    </div>
  );
};

export default MainLayout;
