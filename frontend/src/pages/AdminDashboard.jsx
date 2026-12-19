import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  addQuiz,
  updateQuiz,
  getAllUsers,
  deleteUser,
  getAllQuizzes,
  deleteQuiz,
  getQuizById,
  toggleQuizVisibility,
  getScholarshipCategories,
  getAllScholarshipsAdmin,
  getScholarshipByIdAdmin,
  addScholarship,
  updateScholarship,
  deleteScholarship,
  toggleScholarshipPublish,
} from '../utils/adminApi';
import MessageAlert from '../components/admin/MessageAlert';
import DashSidebar from '../components/admin/DashSidebar';
import DashProfile from '../components/admin/DashProfile';
import DashOverview from '../components/admin/DashOverview';
import QuizForm from '../components/admin/QuizForm';
import QuizList from '../components/admin/QuizList';
import UserList from '../components/admin/UserList';
import SuggestionList from '../components/admin/SuggestionList';
import AttemptList from '../components/admin/AttemptList';
import GrantAccess from '../components/admin/GrantAccess';
import FeatureControls from '../components/admin/FeatureControls';
import CampusPlaces from '../components/admin/CampusPlaces';
import PapersAdmin from '../components/admin/papers/PapersAdmin';
import QuestionList from '../components/admin/QuestionList';
import ScholarshipForm from '../components/admin/ScholarshipForm';
import ScholarshipList from '../components/admin/ScholarshipList';

const AdminDashboard = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState('');
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [scholarshipForm, setScholarshipForm] = useState({
    title: '',
    provider: '',
    slug: '',
    categoryIds: [],
    amount: '',
    startDate: '',
    deadline: '',
    description: '',
    about: '',
    applyUrl: '',
    eligibility: [],
    documents: [],
    steps: [],
    importantInfo: '',
    featured: false,
    status: 'UNPUBLISHED',
  });
  const [editingScholarshipId, setEditingScholarshipId] = useState(null);
  const [scholarshipSearch, setScholarshipSearch] = useState('');

  // Update tab based on URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const tabFromUrl = urlParams.get('tab');
    setTab(tabFromUrl || '');
  }, [location.search]);

  // Quiz form state
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    subject: '',
    examYear: new Date().getFullYear(),
    educationLevel: '', // Backend will set default to 'undergrad'
    createdBy: 1, // Adjust based on logged-in admin
    isActive: true,
    isPaid: false,
    price: 0,
    timeLimit: null, // Time limit in minutes
    hasNegativeMarking: false,
    negativeMarks: null,
    cutoffs: [],
    questions: []
  });

  const [editingQuizId, setEditingQuizId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userType, setUserType] = useState('');

  useEffect(() => {
    if (tab === 'users') {
      fetchUsers();
    } else if (tab === 'viewQuizzes') {
      fetchQuizzes(activeSearch);
    } else if (tab === 'scholarships') {
      fetchScholarshipCategories();
    } else if (tab === 'viewScholarships') {
      fetchScholarshipCategories();
      fetchScholarships(scholarshipSearch);
    }
  }, [tab, currentPage, activeSearch, scholarshipSearch, userSearch, userType]);

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const response = await getAllUsers(currentPage, 10, userSearch, userType);
      const payload = response.data || {};

      setUsers(payload.users || []);
      setTotalPages(payload.pagination?.totalPages || 1);

    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizzes = async (search = '') => {
    try {
      setLoading(true);
      const response = await getAllQuizzes(currentPage, 10, '', '', search);
      const payload = response.data || {};
      setQuizzes(payload.quizzes || []);
      setTotalPages(payload.pagination?.totalPages || 1);
    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchScholarshipCategories = async () => {
    try {
      const response = await getScholarshipCategories();
      const ordered = [...(response.data?.categories || [])].sort((a, b) => {
        const order = { '9th/10th': 1, '11th/12th': 2, UG: 3, PG: 4, PhD: 5, Others: 6, Other: 6 };
        const rankA = order[a?.label] ?? 999;
        const rankB = order[b?.label] ?? 999;
        if (rankA !== rankB) return rankA - rankB;
        return (a?.label || '').localeCompare(b?.label || '');
      });
      setCategories(ordered);
    } catch (error) {
      showMessage('error', error.message || 'Failed to load scholarship categories');
    }
  };

  const fetchScholarships = async (search = '') => {
    try {
      setLoading(true);
      const response = await getAllScholarshipsAdmin(currentPage, 10, search);
      const payload = response.data || {};
      setScholarships(payload.scholarships || []);
      setTotalPages(payload.pagination?.totalPages || 1);
    } catch (error) {
      showMessage('error', error.message || 'Failed to load scholarships');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setActiveSearch(searchQuery);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setCurrentPage(1);
    setActiveSearch('');
  };

  const handleAddQuestion = useCallback(() => {
    setQuizForm(prevForm => ({
      ...prevForm,
      questions: [
        ...prevForm.questions,
        {
          id: Date.now() + Math.random(), // Unique ID for React key
          questionText: '',
          option1: '',
          option2: '',
          option3: '',
          option4: '',
          isCorrect: 1,
          explanation: '',
          imageUrl: null,
          imageFile: null
        }
      ]
    }));
  }, []);

  const handleQuestionChange = useCallback((index, field, value) => {
    setQuizForm(prevForm => {
      const updatedQuestions = [...prevForm.questions];
      updatedQuestions[index] = { ...updatedQuestions[index], [field]: value };
      return { ...prevForm, questions: updatedQuestions };
    });
  }, []);

  const handleImageUpload = useCallback((index, file) => {
    setQuizForm(prevForm => {
      const updatedQuestions = [...prevForm.questions];
      updatedQuestions[index] = { ...updatedQuestions[index], imageFile: file };
      return { ...prevForm, questions: updatedQuestions };
    });
  }, []);

  const handleRemoveQuestion = useCallback((index) => {
    setQuizForm(prevForm => ({
      ...prevForm,
      questions: prevForm.questions.filter((_, i) => i !== index)
    }));
  }, []);

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    
    if (quizForm.questions.length === 0) {
      showMessage('error', 'Please add at least one question');
      return;
    }

    try {
      setLoading(true);
      
      const formData = new FormData();
      
      // Add quiz data as JSON
      const quizData = {
        ...quizForm,
        cutoffs: (quizForm.cutoffs || []).map((cutoff) => ({
          year: cutoff.year,
          general: cutoff.general,
          muslim: cutoff.muslim,
          muslimObcSt: cutoff.muslimObcSt,
          muslimWomen: cutoff.muslimWomen,
          jk: cutoff.jk,
          km: cutoff.km,
          pwd: cutoff.pwd,
          pwdLocomoter: cutoff.pwdLocomoter,
          pwdBlindVision: cutoff.pwdBlindVision,
          pwdHearing: cutoff.pwdHearing,
          jamiaInternal: cutoff.jamiaInternal
        })),
        questions: quizForm.questions.map(q => ({
          questionText: q.questionText,
          option1: q.option1,
          option2: q.option2,
          option3: q.option3,
          option4: q.option4,
          isCorrect: q.isCorrect,
          explanation: q.explanation,
          imageUrl: q.imageUrl
        }))
      };
      
      formData.append('quizData', JSON.stringify(quizData));
      
      // Add image files
      quizForm.questions.forEach((q, index) => {
        if (q.imageFile) {
          formData.append(`image_${index}`, q.imageFile);
        }
      });

      if (editingQuizId) {
        await updateQuiz(editingQuizId, formData);
        showMessage('success', 'Quiz updated successfully!');
      } else {
        await addQuiz(formData);
        showMessage('success', 'Quiz added successfully!');
      }
      
      // Reset form
      setQuizForm({
        title: '',
        description: '',
        subject: '',
        examYear: new Date().getFullYear(),
        educationLevel: '',
        createdBy: 1,
        isActive: true,
        isPaid: false,
        price: 0,
        timeLimit: null,
        hasNegativeMarking: false,
        negativeMarks: null,
        cutoffs: [],
        questions: []
      });
      setEditingQuizId(null);
    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      setLoading(true);
      await deleteUser(userId);
      showMessage('success', 'User deleted successfully!');
      fetchUsers();
    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm('Are you sure you want to delete this quiz? This action cannot be undone.')) {
      return;
    }

    try {
      setLoading(true);
      await deleteQuiz(quizId);
      showMessage('success', 'Quiz deleted successfully!');
      fetchQuizzes();
    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const normalizeScholarshipTextList = (value) => {
    if (typeof value === 'string') {
      return value.split(/\n|,/) .map((item) => item.trim()).filter(Boolean);
    }
    if (Array.isArray(value)) return value.filter(Boolean);
    return [];
  };

  const handleScholarshipInput = (field, value) => {
    setScholarshipForm((prev) => {
      if (field === 'eligibility' || field === 'documents' || field === 'steps') {
        return { ...prev, [field]: normalizeScholarshipTextList(value) };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleSubmitScholarship = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      const payload = {
        ...scholarshipForm,
        eligibility: normalizeScholarshipTextList(scholarshipForm.eligibility),
        documents: normalizeScholarshipTextList(scholarshipForm.documents),
        steps: normalizeScholarshipTextList(scholarshipForm.steps),
        categoryIds: scholarshipForm.categoryIds || [],
      };

      if (editingScholarshipId) {
        await updateScholarship(editingScholarshipId, payload);
        showMessage('success', 'Scholarship updated successfully!');
      } else {
        await addScholarship(payload);
        showMessage('success', 'Scholarship created successfully!');
      }

      setScholarshipForm({
        title: '',
        provider: '',
        slug: '',
        categoryIds: [],
        amount: '',
        startDate: '',
        deadline: '',
        description: '',
        about: '',
        applyUrl: '',
        eligibility: [],
        documents: [],
        steps: [],
        importantInfo: '',
        featured: false,
        status: 'UNPUBLISHED',
      });
      setEditingScholarshipId(null);
      fetchScholarships();
    } catch (error) {
      showMessage('error', error.response?.data?.message || error.message || 'Failed to save scholarship');
    } finally {
      setLoading(false);
    }
  };

  const handleEditScholarship = async (scholarshipId) => {
    try {
      setLoading(true);
      const response = await getScholarshipByIdAdmin(scholarshipId);
      const scholarship = response.data || {};
      setScholarshipForm({
        title: scholarship.title || '',
        provider: scholarship.provider || '',
        slug: scholarship.slug || '',
        categoryIds: Array.isArray(scholarship.categoryIds)
          ? scholarship.categoryIds.map(Number)
          : (scholarship.categoryId ? [Number(scholarship.categoryId)] : []),
        amount: scholarship.amount || '',
        startDate: scholarship.startDate ? new Date(scholarship.startDate).toISOString().split('T')[0] : '',
        deadline: scholarship.deadline ? new Date(scholarship.deadline).toISOString().split('T')[0] : '',
        description: scholarship.description || '',
        about: scholarship.about || '',
        applyUrl: scholarship.applyUrl || '',
        eligibility: Array.isArray(scholarship.eligibility) ? scholarship.eligibility : [],
        documents: Array.isArray(scholarship.documents) ? scholarship.documents : [],
        steps: Array.isArray(scholarship.steps) ? scholarship.steps : [],
        importantInfo: scholarship.importantInfo || '',
        featured: Boolean(scholarship.featured),
        status: scholarship.status || 'UNPUBLISHED',
      });
      setEditingScholarshipId(scholarshipId);
      navigate('/admin?tab=scholarships');
      showMessage('success', 'Scholarship loaded for editing');
    } catch (error) {
      showMessage('error', error.message || 'Unable to load scholarship');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteScholarship = async (scholarshipId) => {
    if (!window.confirm('Are you sure you want to delete this scholarship?')) {
      return;
    }

    try {
      setLoading(true);
      await deleteScholarship(scholarshipId);
      showMessage('success', 'Scholarship deleted successfully');
      fetchScholarships();
    } catch (error) {
      showMessage('error', error.message || 'Failed to delete scholarship');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleScholarshipPublish = async (scholarshipId) => {
    try {
      setLoading(true);
      await toggleScholarshipPublish(scholarshipId);
      showMessage('success', 'Scholarship status updated');
      fetchScholarships();
    } catch (error) {
      showMessage('error', error.message || 'Failed to update scholarship status');
    } finally {
      setLoading(false);
    }
  };

  const handleEditQuiz = async (quizId) => {
    try {
      setLoading(true);
      const response = await getQuizById(quizId);
      const quiz = response.data;
      
      const sortedQuestions = [...quiz.questions].sort((a, b) => {
        const aOrder = a.questionOrder ?? a.id ?? 0;
        const bOrder = b.questionOrder ?? b.id ?? 0;
        return aOrder - bOrder;
      });

      // Populate form with quiz data
      setQuizForm({
        title: quiz.title,
        description: quiz.description || '',
        subject: quiz.subject,
        examYear: quiz.examYear,
        educationLevel: quiz.educationLevel || '', // Keep existing or empty
        createdBy: 1,
        isActive: quiz.isActive !== undefined ? quiz.isActive : true,
        isPaid: quiz.isPaid,
        price: quiz.price || 0,
        timeLimit: quiz.timeLimit || null,
        hasNegativeMarking: quiz.hasNegativeMarking || false,
        negativeMarks: quiz.negativeMarks || null,
        cutoffs: (quiz.cutoffs || []).map((cutoff) => ({
          id: cutoff.id || `${cutoff.quizId}-${cutoff.year}`,
          year: cutoff.year,
          general: cutoff.general ?? '',
          muslim: cutoff.muslim ?? '',
          muslimObcSt: cutoff.muslimObcSt ?? '',
          muslimWomen: cutoff.muslimWomen ?? '',
          jk: cutoff.jk ?? '',
          km: cutoff.km ?? '',
          pwd: cutoff.pwd ?? '',
          pwdLocomoter: cutoff.pwdLocomoter ?? '',
          pwdBlindVision: cutoff.pwdBlindVision ?? '',
          pwdHearing: cutoff.pwdHearing ?? '',
          jamiaInternal: cutoff.jamiaInternal ?? ''
        })),
        questions: sortedQuestions.map((q, idx) => ({
          id: q.id || Date.now() + idx, // Use existing ID or generate one
          questionText: q.questionText,
          option1: q.option1,
          option2: q.option2,
          option3: q.option3,
          option4: q.option4,
          isCorrect: q.isCorrect || 1,
          explanation: q.explanation || '',
          imageUrl: q.imageUrl,
          imageFile: null
        }))
      });
      
      setEditingQuizId(quizId);
      navigate('/admin?tab=quizzes');
      showMessage('success', 'Quiz loaded for editing');
    } catch (error) {
      showMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVisibility = async (quizId, currentStatus) => {
    try {
      setLoading(true);
      await toggleQuizVisibility(quizId);
      showMessage('success', `Quiz ${currentStatus ? 'hidden' : 'shown'} successfully!`);
      fetchQuizzes();
    } catch (error) {
      showMessage('error', error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="md:w-64 flex-shrink-0">
        <DashSidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Message Alert */}
        {message.text && (
          <div className="p-4 md:p-6">
            <MessageAlert message={message} />
          </div>
        )}

        {/* Tab Content */}
        {/* Overview/Dashboard */}
        {(!tab || tab === '') && <DashOverview />}

        {/* Profile */}
        {tab === 'profile' && <DashProfile />}

        {/* Quiz Management Tab */}
        {tab === 'quizzes' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  Add/Edit Quiz
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Create new quizzes or edit existing ones
                </p>
              </div>
              <QuizForm
                quizForm={quizForm}
                setQuizForm={setQuizForm}
                editingQuizId={editingQuizId}
                setEditingQuizId={setEditingQuizId}
                loading={loading}
                onSubmit={handleSubmitQuiz}
                onAddQuestion={handleAddQuestion}
                onQuestionChange={handleQuestionChange}
                onImageUpload={handleImageUpload}
                onRemoveQuestion={handleRemoveQuestion}
              />
            </div>
          </div>
        )}



        {/* View All Quizzes Tab */}
        {tab === 'viewQuizzes' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">

              {/* Quiz Search Bar */}
              <div className="mb-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 flex flex-col sm:flex-row items-center gap-3">
                <form onSubmit={handleSearch} className="flex-1 w-full flex gap-2">
                  <input
                    type="text"
                    placeholder="Search quizzes by title or description..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg text-sm transition-all shadow-sm"
                  >
                    Search
                  </button>
                  {activeSearch && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      className="px-4 py-2 border border-gray-300 text-gray-700 dark:text-gray-300 dark:border-gray-600 rounded-lg text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                </form>
              </div>

              <QuizList
                quizzes={quizzes}
                loading={loading}
                currentPage={currentPage}
                totalPages={totalPages}
                setCurrentPage={setCurrentPage}
                onEdit={handleEditQuiz}
                onDelete={handleDeleteQuiz}
                onToggleVisibility={handleToggleVisibility}
              />
            </div>
          </div>
        )}

        {/* Add/Edit Scholarship Tab */}
        {tab === 'scholarships' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-6xl mx-auto">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  Add/Edit Scholarship
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Create new scholarship opportunities or edit existing ones.
                </p>
              </div>

              <ScholarshipForm
                form={scholarshipForm}
                categories={categories}
                editingId={editingScholarshipId}
                loading={loading}
                onChange={handleScholarshipInput}
                onSubmit={handleSubmitScholarship}
                onCancel={() => {
                  setEditingScholarshipId(null);
                  setScholarshipForm({
                    title: '',
                    provider: '',
                    slug: '',
                    categoryIds: [],
                    amount: '',
                    deadline: '',
                    description: '',
                    about: '',
                    applyUrl: '',
                    eligibility: [],
                    documents: [],
                    steps: [],
                    importantInfo: '',
                    featured: false,
                    status: 'UNPUBLISHED',
                  });
                }}
              />
            </div>
          </div>
        )}

        {/* View All Scholarships Tab */}
        {tab === 'viewScholarships' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  All Scholarships
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  View and manage all scholarship listings.
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <input
                    type="text"
                    value={scholarshipSearch}
                    onChange={(e) => setScholarshipSearch(e.target.value)}
                    placeholder="Search scholarships"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage(1);
                      fetchScholarships(scholarshipSearch);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-semibold rounded-lg"
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScholarshipSearch('');
                      setCurrentPage(1);
                      fetchScholarships('');
                    }}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm rounded-lg text-gray-700 dark:text-gray-200"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <ScholarshipList
                scholarships={scholarships}
                loading={loading}
                currentPage={currentPage}
                totalPages={totalPages}
                setCurrentPage={setCurrentPage}
                onEdit={handleEditScholarship}
                onDelete={handleDeleteScholarship}
                onTogglePublish={handleToggleScholarshipPublish}
              />
            </div>
          </div>
        )}

        {/* User Management Tab */}
        {tab === 'users' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  Manage Users
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  View and manage user accounts
                </p>
              </div>
              <UserList
                users={users}
                loading={loading}
                currentPage={currentPage}
                totalPages={totalPages}
                setCurrentPage={setCurrentPage}
                onDelete={handleDeleteUser}
                search={userSearch}
                onSearch={(text) => {
                  setCurrentPage(1);
                  setUserSearch(text);
                }}
                typeFilter={userType}
                onTypeFilter={(value) => {
                  setCurrentPage(1);
                  setUserType(value);
                }}
              />
            </div>
          </div>
        )}

        {/* Suggestions Tab */}
        {tab === 'suggestions' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  User Suggestions
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  View and manage user feedback and suggestions
                </p>
              </div>
              <SuggestionList />
            </div>
          </div>
        )}

        {/* Attempts Tab */}
        {tab === 'attempts' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  Quiz Attempts
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  View and manage all user quiz attempts
                </p>
              </div>
              <AttemptList />
            </div>
          </div>
        )}

        {/* Grant Access Tab */}
        {tab === 'grantAccess' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-4xl mx-auto">
              <GrantAccess 
                onSuccess={(msg) => showMessage('success', msg)}
                onError={(msg) => showMessage('error', msg)}
              />
            </div>
          </div>
        )}

        {tab === 'coursePapers' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <PapersAdmin
                onSuccess={(msg) => showMessage('success', msg)}
                onError={(msg) => showMessage('error', msg)}
              />
            </div>
          </div>
        )}

        {tab === 'campusPlaces' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <CampusPlaces
                onSuccess={(msg) => showMessage('success', msg)}
                onError={(msg) => showMessage('error', msg)}
              />
            </div>
          </div>
        )}

        {tab === 'monetization' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              <FeatureControls
                onSuccess={(msg) => showMessage('success', msg)}
                onError={(msg) => showMessage('error', msg)}
              />
            </div>
          </div>
        )}

        {/* Q&A Tab */}
        {tab === 'questions' && (
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="max-w-5xl mx-auto">
              <div className="mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                  Questions & Answers
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Manage user questions and provide answers
                </p>
              </div>
              <QuestionList 
                onSuccess={(msg) => showMessage('success', msg)}
                onError={(msg) => showMessage('error', msg)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
