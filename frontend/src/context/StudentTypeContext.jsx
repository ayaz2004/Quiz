import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { getStudyProfile, saveStudentType } from '../utils/studyProfileApi';

// eslint-disable-next-line react-refresh/only-export-components
export const StudentTypeContext = createContext(null);

/**
 * Loads the signed-in user's student type once, so the navbar, the mobile
 * tab bar and the home page all agree on it and change together on save.
 */
export const StudentTypeProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  // Signed out needs no fetch: the value then reads as "no type".
  const [state, setState] = useState({ type: null, profile: null, loaded: false });

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let cancelled = false;
    getStudyProfile()
      .catch(() => null)
      .then((profile) => {
        if (!cancelled) setState({ type: profile?.studentType ?? null, profile, loaded: true });
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const save = useCallback(async (next) => {
    const profile = await saveStudentType(next);
    const type = profile?.studentType ?? null;
    setState({ type, profile, loaded: true });
    return type;
  }, []);

  const value = useMemo(
    () =>
      isAuthenticated
        ? { type: state.type, profile: state.profile, loading: !state.loaded, save }
        : { type: null, profile: null, loading: false, save },
    [isAuthenticated, state, save]
  );

  return <StudentTypeContext.Provider value={value}>{children}</StudentTypeContext.Provider>;
};
