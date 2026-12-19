import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Quizzes from './pages/Quizzes';
import Scholarships from './pages/Scholarships';
import Papers from './pages/Papers';
import ScholarshipDetails from './pages/ScholarshipDetails';
import TakeQuiz from './pages/TakeQuiz';
import QuizResult from './pages/QuizResult';
import Attempts from './pages/Attempts';
import About from './pages/About';
import AdminDashboard from './pages/AdminDashboard';
import UserProfile from './pages/UserProfile';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Terms from './pages/Terms';
import PrivacyPolicy from './pages/PrivacyPolicy';
import DeleteAccount from './pages/DeleteAccount';
import AskQuestion from './pages/AskQuestion';
import MyQuestions from './pages/MyQuestions';
import ProtectedRoute from './components/ProtectedRoute';
import Welcome from './pages/Welcome';

const JmiResult = lazy(() => import('./pages/JmiResult'));
const TrackedResults = lazy(() => import('./pages/TrackedResults'));

export default function App() {
  return (
    <Router>
      <Suspense fallback={<div className="min-h-[40vh] flex items-center justify-center text-sm text-gray-500 dark:text-gray-400">Loading...</div>}>
        <Routes>
          {/* All routes use MainLayout */}
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="signin" element={<SignIn />} />
            <Route path="signup" element={<SignUp />} />
            <Route path="verify-email/:token" element={<VerifyEmail />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password/:token" element={<ResetPassword />} />
            <Route path="terms" element={<Terms />} />
            <Route path="privacy" element={<PrivacyPolicy />} />
            <Route path="delete-account" element={<DeleteAccount />} />
            <Route path="quizzes" element={<Quizzes />} />
            <Route path="scholarships" element={<Scholarships />} />
            <Route path="papers" element={<Papers />} />
            <Route path="papers/department/:departmentId" element={<Papers />} />
            <Route path="papers/programme/:programmeId" element={<Papers />} />
            <Route path="papers/programme/:programmeId/:subjectId" element={<Papers />} />
            <Route path="scholarships/:scholarshipId" element={<ScholarshipDetails />} />
            <Route path="amu-pyq" element={<Quizzes university="AMU" />} />
            <Route path="jmi-pyq" element={<Quizzes university="JMI" />} />
            <Route path="jmi-result" element={<JmiResult />} />
            <Route path="tracked-results" element={
              <ProtectedRoute>
                <TrackedResults />
              </ProtectedRoute>
            } />
            <Route path="quiz/:quizId" element={
              <ProtectedRoute>
                <TakeQuiz />
              </ProtectedRoute>
            } />
            <Route path="quiz/result/:quizId" element={
              <ProtectedRoute>
                <QuizResult />
              </ProtectedRoute>
            } />
            <Route path="attempts" element={
              <ProtectedRoute>
                <Attempts />
              </ProtectedRoute>
            } />
            <Route path="welcome" element={
              <ProtectedRoute>
                <Welcome />
              </ProtectedRoute>
            } />
            <Route path="profile" element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            } />
            <Route path="ask-question" element={<AskQuestion />} />
            <Route path="my-questions" element={
              <ProtectedRoute>
                <MyQuestions />
              </ProtectedRoute>
            } />
            <Route path="about" element={<About />} />
            <Route path="admin" element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}
