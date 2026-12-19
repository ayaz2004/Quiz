import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import MobileTabBar from '../components/MobileTabBar';
import { useRouteSeoDefaults } from '../hooks/usePageSeo';

const MainLayout = () => {
  const location = useLocation();
  useRouteSeoDefaults(location.pathname);
  const isQuizPage = location.pathname.startsWith('/quiz/') && !location.pathname.includes('/result');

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
      {!isQuizPage && <MobileTabBar />}
    </div>
  );
};

export default MainLayout;
