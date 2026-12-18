import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getStudyProfile, saveStudentType } from '../utils/studyProfileApi';

/**
 * The signed-in user's student type from their account:
 * { preparing, enrolled, university, programmeId, programmeName, departmentName, year },
 * or null when they have not chosen yet (or are signed out). `profile` is the
 * whole study profile (target exam, exam date, daily goal), shared with the app.
 */
const useStudentType = () => {
  const { isAuthenticated } = useAuth();
  // Signed out needs no fetch: the hook then returns null without touching state.
  const [state, setState] = useState({ type: null, profile: null, loaded: null });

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

  if (!isAuthenticated) return { type: null, profile: null, loading: false, save };
  return { type: state.type, profile: state.profile, loading: state.loaded !== true, save };
};

export default useStudentType;
