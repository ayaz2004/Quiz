import api from './api';

/** The signed-in user's study profile, or null when none is saved yet. */
export const getStudyProfile = async () => {
  const res = await api.get('/api/study-profile');
  return res.data?.data?.profile ?? null;
};

/**
 * Saves who the user is: preparing for an entrance exam, enrolled at JMI or
 * AMU, or both. For enrolled students also the university, programme and
 * year. The same field the app saves, so both stay in step.
 */
export const saveStudentType = async ({ preparing, enrolled, university, programmeId, year }) => {
  const res = await api.put('/api/study-profile', {
    studentType: {
      preparing: !!preparing,
      enrolled: !!enrolled,
      ...(enrolled
        ? {
            university,
            programmeId: programmeId ? Number(programmeId) : null,
            year: year ? Number(year) : null,
          }
        : {}),
    },
  });
  return res.data?.data?.profile ?? null;
};

/** Programmes of a university ('JMI' or 'AMU'); empty when it has none listed yet. */
export const getProgrammes = async (university) => {
  try {
    const res = await api.get(`/api/papers/${university.toLowerCase()}/programmes`);
    return res.data?.data?.programmes ?? [];
  } catch {
    return [];
  }
};
