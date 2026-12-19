const API_URL =  import.meta.env.VITE_API_URL;
import axios from "axios";

/**
 * Add a new quiz with questions
 * @param {FormData} formData - Form data containing quizData JSON and image files
 * @returns {Promise} API response
 */
export const addQuiz = async (formData) => {
  try {
    const response = await fetch(`${API_URL}/api/admin/add-quiz`, {
      method: "POST",
      credentials: 'include', // Send cookies with request
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to add quiz");
    }

    return data;
  } catch (error) {
    console.error("Add Quiz Error:", error);
    throw error;
  }
};

/**
 * Update an existing quiz and its questions
 * @param {number} quizId - ID of the quiz to update
 * @param {FormData} formData - Form data containing quizData JSON and image files
 * @returns {Promise} API response
 */
export const updateQuiz = async (quizId, formData) => {
  try {
    const response = await fetch(`${API_URL}/api/admin/update-quiz/${quizId}`, {
      method: "PUT",
      credentials: 'include', // Send cookies with request
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to update quiz");
    }

    return data;
  } catch (error) {
    console.error("Update Quiz Error:", error);
    throw error;
  }
};

/**
 * Get all users with pagination
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @param {string} token - Admin access token
 * @returns {Promise} API response with users and pagination data
 */
export const getAllUsers = async (page = 1, limit = 10, search = '', type = '') => {
  try {
    const response = await axios.get(
      `${API_URL}/api/admin/get-all-users`,
      { params: { page, limit, ...(search ? { search } : {}), ...(type ? { type } : {}) }, withCredentials: true }
    );

    return response.data; // ✅ axios already parsed JSON
  } catch (error) {
    console.error("Get All Users Error:", error.response?.data || error.message);
    throw error;
  }
};


/**
 * Delete a user by ID
 * @param {number} userId - ID of the user to delete
 * @returns {Promise} API response
 */
export const deleteUser = async (userId) => {
  try {
    const response = await fetch(`${API_URL}/api/admin/delete-user/${userId}`, {
      method: "DELETE",
      credentials: 'include', // Send cookies with request
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete user");
    }

    return data;
  } catch (error) {
    console.error("Delete User Error:", error);
    throw error;
  }
};

/**
 * Get all quizzes with pagination and filters
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @param {string} subject - Filter by subject (optional)
 * @param {number} year - Filter by year (optional)
 * @param {string} search - Search query (optional)
 * @returns {Promise} API response with quizzes and pagination data
 */
export const getAllQuizzes = async (page = 1, limit = 10, subject = '', year = '', search = '') => {
  try {
    let url = `${API_URL}/api/quiz/list?page=${page}&limit=${limit}`;
    if (subject) url += `&subject=${subject}`;
    if (year) url += `&year=${year}`;
    if (search) url += `&search=${search}`;

    const response = await axios.get(url, { withCredentials: true });
    return response.data;
  } catch (error) {
    console.error("Get All Quizzes Error:", error.response?.data || error.message);
    throw error;
  }
};

export const getScholarshipCategories = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/api/admin/scholarship-categories`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Get Scholarship Categories Error:", error.response?.data || error.message);
    throw error;
  }
};

export const getAllScholarshipsAdmin = async (page = 1, limit = 20, search = '') => {
  try {
    const response = await axios.get(
      `${API_URL}/api/admin/scholarships`,
      {
        params: { page, limit, search },
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Get All Scholarships Admin Error:", error.response?.data || error.message);
    throw error;
  }
};

export const getScholarshipByIdAdmin = async (scholarshipId) => {
  try {
    const response = await axios.get(
      `${API_URL}/api/admin/scholarship/${scholarshipId}`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Get Scholarship By ID Admin Error:", error.response?.data || error.message);
    throw error;
  }
};

export const addScholarship = async (scholarshipData) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/admin/add-scholarship`,
      scholarshipData,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Add Scholarship Error:", error.response?.data || error.message);
    throw error;
  }
};

export const updateScholarship = async (scholarshipId, scholarshipData) => {
  try {
    const response = await axios.put(
      `${API_URL}/api/admin/update-scholarship/${scholarshipId}`,
      scholarshipData,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Update Scholarship Error:", error.response?.data || error.message);
    throw error;
  }
};

export const deleteScholarship = async (scholarshipId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/api/admin/delete-scholarship/${scholarshipId}`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Delete Scholarship Error:", error.response?.data || error.message);
    throw error;
  }
};

export const toggleScholarshipPublish = async (scholarshipId) => {
  try {
    const response = await axios.put(
      `${API_URL}/api/admin/scholarship/${scholarshipId}/toggle-publish`,
      {},
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Toggle Scholarship Publish Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Delete a quiz by ID
 * @param {number} quizId - ID of the quiz to delete
 * @returns {Promise} API response
 */
export const deleteQuiz = async (quizId) => {
  try {
    const response = await fetch(`${API_URL}/api/admin/delete-quiz/${quizId}`, {
      method: "DELETE",
      credentials: 'include',
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to delete quiz");
    }

    return data;
  } catch (error) {
    console.error("Delete Quiz Error:", error);
    throw error;
  }
};

/**
 * Get a single quiz by ID with all questions (for admin editing - includes explanations and correct answers)
 * @param {number} quizId - ID of the quiz
 * @returns {Promise} API response with quiz details
 */
export const getQuizById = async (quizId) => {
  try {
    const response = await axios.get(
      `${API_URL}/api/admin/quiz/${quizId}`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Get Quiz By ID Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get dashboard statistics
 * @returns {Promise} API response with dashboard stats
 */
export const getDashboardStats = async () => {
  try {
    const response = await axios.get(
      `${API_URL}/api/admin/dashboard-stats`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Get Dashboard Stats Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get all suggestions with pagination and filtering
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {string} status - Filter by status (all, pending, reviewed, resolved)
 * @returns {Promise} API response with suggestions
 */
export const getAllSuggestions = async (page = 1, limit = 20, status = 'all', search = '') => {
  try {
    const response = await axios.get(
      `${API_URL}/api/admin/suggestions`,
      { 
        params: { page, limit, status, ...(search ? { search } : {}) },
        withCredentials: true 
      }
    );
    return response.data;
  } catch (error) {
    console.error("Get All Suggestions Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Update suggestion status
 * @param {number} suggestionId - ID of the suggestion
 * @param {string} status - New status (pending, reviewed, resolved)
 * @returns {Promise} API response
 */
export const updateSuggestionStatus = async (suggestionId, status) => {
  try {
    const response = await axios.patch(
      `${API_URL}/api/admin/suggestions/${suggestionId}`,
      { status },
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Update Suggestion Status Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Delete a suggestion
 * @param {number} suggestionId - ID of the suggestion
 * @returns {Promise} API response
 */
export const deleteSuggestion = async (suggestionId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/api/admin/suggestions/${suggestionId}`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Delete Suggestion Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get all quiz attempts with pagination and filtering
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {number} quizId - Filter by quiz ID (optional)
 * @param {number} userId - Filter by user ID (optional)
 * @returns {Promise} API response with attempts
 */
export const getAllAttempts = async (page = 1, limit = 20, quizId = null, userId = null, search = '') => {
  try {
    const params = { page, limit };
    if (search) params.search = search;
    if (quizId) params.quizId = quizId;
    if (userId) params.userId = userId;
    
    const response = await axios.get(
      `${API_URL}/api/admin/attempts`,
      { 
        params,
        withCredentials: true 
      }
    );
    return response.data;
  } catch (error) {
    console.error("Get All Attempts Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Delete a quiz attempt
 * @param {number} attemptId - ID of the attempt
 * @returns {Promise} API response
 */
export const deleteAttempt = async (attemptId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/api/admin/attempts/${attemptId}`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Delete Attempt Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Grant quiz access to a user
 * @param {number} userId - ID of the user
 * @param {number} quizId - ID of the quiz
 * @returns {Promise} API response
 */
export const grantQuizAccess = async (userId, quizId) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/admin/grant-access`,
      { userId, quizId },
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Grant Quiz Access Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Toggle quiz visibility (isActive field)
 * @param {number} quizId - ID of the quiz
 * @returns {Promise} API response
 */
export const toggleQuizVisibility = async (quizId) => {
  try {
    const response = await axios.put(
      `${API_URL}/api/admin/quiz/${quizId}/toggle-visibility`,
      {},
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Toggle Quiz Visibility Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Revoke quiz access from a user
 * @param {number} userId - ID of the user
 * @param {number} quizId - ID of the quiz
 * @returns {Promise} API response
 */
export const revokeQuizAccess = async (userId, quizId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/api/admin/revoke-access`,
      { 
        data: { userId, quizId },
        withCredentials: true 
      }
    );
    return response.data;
  } catch (error) {
    console.error("Revoke Quiz Access Error:", error.response?.data || error.message);
    throw error;
  }
};

/**
 * Get all granted accesses with pagination
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @param {number} userId - Filter by user ID (optional)
 * @param {number} quizId - Filter by quiz ID (optional)
 * @returns {Promise} API response with granted accesses
 */
export const getGrantedAccesses = async (page = 1, limit = 20, userId = null, quizId = null) => {
  try {
    const params = { page, limit };
    if (userId) params.userId = userId;
    if (quizId) params.quizId = quizId;
    
    const response = await axios.get(
      `${API_URL}/api/admin/granted-accesses`,
      { 
        params,
        withCredentials: true 
      }
    );
    return response.data;
  } catch (error) {
    console.error("Get Granted Accesses Error:", error.response?.data || error.message);
    throw error;
  }
};

export const getAllCutoffs = async (quizId = null) => {
  try {
    const params = {};
    if (quizId) params.quizId = quizId;

    const response = await axios.get(
      `${API_URL}/api/admin/cutoffs`,
      {
        params,
        withCredentials: true,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Get All Cutoffs Error:", error.response?.data || error.message);
    throw error;
  }
};

export const addCutoff = async (cutoffData) => {
  try {
    const response = await axios.post(
      `${API_URL}/api/admin/cutoffs`,
      cutoffData,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Add Cutoff Error:", error.response?.data || error.message);
    throw error;
  }
};

export const updateCutoff = async (cutoffId, cutoffData) => {
  try {
    const response = await axios.put(
      `${API_URL}/api/admin/cutoffs/${cutoffId}`,
      cutoffData,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Update Cutoff Error:", error.response?.data || error.message);
    throw error;
  }
};

/** Course papers: catalogue (universities, programmes, subjects, exam types). */
export const getPaperCatalogue = async (university) => {
  const response = await axios.get(`${API_URL}/api/admin/papers/catalogue`, {
    params: university ? { university } : {},
    withCredentials: true,
  });
  return response.data;
};

const catalogueSave = (kind) => async (item) => {
  const { id, ...body } = item;
  const response = id
    ? await axios.put(`${API_URL}/api/admin/papers/${kind}/${id}`, body, { withCredentials: true })
    : await axios.post(`${API_URL}/api/admin/papers/${kind}`, body, { withCredentials: true });
  return response.data;
};

export const saveUniversity = catalogueSave('universities');
export const saveFaculty = catalogueSave('faculties');
export const saveDepartment = catalogueSave('departments');
export const saveProgramme = catalogueSave('programmes');
export const saveSubject = catalogueSave('subjects');
export const saveExamType = catalogueSave('exam-types');

export const listAdminPapers = async (params) => {
  const response = await axios.get(`${API_URL}/api/admin/papers`, { params, withCredentials: true });
  return response.data;
};

/** fields: programmeId, term, subjectId, examTypeId, session, note, confirmDuplicate. */
export const uploadPaper = async (fields, file, onProgress) => {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') form.append(k, v);
  });
  form.append('file', file);
  const response = await axios.post(`${API_URL}/api/admin/papers`, form, {
    withCredentials: true,
    onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : null),
  });
  return response.data;
};

export const updatePaper = async (id, fields) => {
  const response = await axios.put(`${API_URL}/api/admin/papers/${id}`, fields, { withCredentials: true });
  return response.data;
};

export const replacePaperFile = async (id, file) => {
  const form = new FormData();
  form.append('file', file);
  const response = await axios.put(`${API_URL}/api/admin/papers/${id}/file`, form, { withCredentials: true });
  return response.data;
};

/** Campus map outlines (public). */
export const getCampusMap = async (campus) => {
  const response = await axios.get(`${API_URL}/api/campus/${campus}/map`);
  return response.data;
};

export const getAdminCampusPlaces = async (campus) => {
  const response = await axios.get(`${API_URL}/api/admin/campus/${campus}/places`, { withCredentials: true });
  return response.data;
};

export const createCampusPlace = async (campus, place) => {
  const response = await axios.post(`${API_URL}/api/admin/campus/${campus}/places`, place, { withCredentials: true });
  return response.data;
};

export const updateCampusPlace = async (id, place) => {
  const response = await axios.put(`${API_URL}/api/admin/campus-places/${id}`, place, { withCredentials: true });
  return response.data;
};

export const deleteCampusPlace = async (id) => {
  const response = await axios.delete(`${API_URL}/api/admin/campus-places/${id}`, { withCredentials: true });
  return response.data;
};

/** Feature switches (leaderboard, charging, ...). */
export const getFeatureFlags = async () => {
  const response = await axios.get(`${API_URL}/api/admin/features`, { withCredentials: true });
  return response.data;
};

export const setFeatureFlag = async (key, enabled) => {
  const response = await axios.put(
    `${API_URL}/api/admin/features/${key}`,
    { enabled },
    { withCredentials: true }
  );
  return response.data;
};

export const getMonetization = async () => {
  const response = await axios.get(`${API_URL}/api/admin/monetization`, { withCredentials: true });
  return response.data;
};

/** freeLimit: whole number or null (unlimited). enforced=false only measures. */
export const updateFeatureLimit = async (key, freeLimit, enforced) => {
  const response = await axios.put(
    `${API_URL}/api/admin/limits/${key}`,
    { freeLimit, enforced },
    { withCredentials: true }
  );
  return response.data;
};

export const setUserPlan = async (email, plan, planExpiresAt = null) => {
  const response = await axios.put(
    `${API_URL}/api/admin/plans`,
    { email, plan, planExpiresAt },
    { withCredentials: true }
  );
  return response.data;
};

/** month: "YYYY-MM"; replaces the amount for that item and month. */
export const saveMonthlyCost = async (month, item, amount) => {
  const response = await axios.put(
    `${API_URL}/api/admin/costs`,
    { month, item, amount },
    { withCredentials: true }
  );
  return response.data;
};

export const deleteMonthlyCost = async (costId) => {
  const response = await axios.delete(`${API_URL}/api/admin/costs/${costId}`, { withCredentials: true });
  return response.data;
};

export const deleteCutoff = async (cutoffId) => {
  try {
    const response = await axios.delete(
      `${API_URL}/api/admin/cutoffs/${cutoffId}`,
      { withCredentials: true }
    );
    return response.data;
  } catch (error) {
    console.error("Delete Cutoff Error:", error.response?.data || error.message);
    throw error;
  }
};
