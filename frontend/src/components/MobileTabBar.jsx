import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useStudentType from '../hooks/useStudentType';
import { mobileTabs } from '../config/navigation';

/**
 * Bottom tab bar on phones, like the Unistia app: the four places this
 * student uses most, then their account. Hidden from tablet width up,
 * where the header shows every link.
 */
const MobileTabBar = () => {
  const { isAuthenticated, user } = useAuth();
  const { type } = useStudentType();
  const tabs = mobileTabs(isAuthenticated, type).map((t) =>
    t.path === '/profile' && user?.isAdmin ? { ...t, path: '/admin' } : t
  );

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur dark:border-gray-700 dark:bg-gray-800/95 lg:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <ul className="mx-auto flex max-w-lg">
        {tabs.map(({ name, short, path, icon: Icon }) => (
          <li key={path} className="flex-1">
            <NavLink
              to={path}
              end={path === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 pb-2 pt-2 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-emerald-100 dark:bg-emerald-500/20' : ''
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="max-w-full truncate px-1">{short || name}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default MobileTabBar;
