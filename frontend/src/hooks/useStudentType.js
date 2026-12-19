import { useContext } from 'react';
import { StudentTypeContext } from '../context/StudentTypeContext';

/**
 * The signed-in user's student type from their account:
 * { preparing, enrolled, university, programmeId, programmeName, departmentName, year },
 * or null when they have not chosen yet (or are signed out). `profile` is the
 * whole study profile (target exam, exam date, daily goal), shared with the app.
 * Read from StudentTypeProvider, so every caller sees the same value.
 */
const useStudentType = () => useContext(StudentTypeContext);

export default useStudentType;
