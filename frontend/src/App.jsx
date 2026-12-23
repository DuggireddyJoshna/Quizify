import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/common/ProtectedRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ExploreQuizzesPage from './pages/public/ExploreQuizzesPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import ForgotPasswordPage from './pages/public/ForgotPasswordPage';
import ResetPasswordPage from './pages/public/ResetPasswordPage';
import JoinLivePage from './pages/public/JoinLivePage';

// Live Player Page
import LivePlayPage from './pages/live/LivePlayPage';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentQuizzesPage from './pages/student/StudentQuizzesPage';
import QuizDetailPage from './pages/student/QuizDetailPage';
import QuizAttemptPage from './pages/student/QuizAttemptPage';
import QuizResultPage from './pages/student/QuizResultPage';
import StudentHistoryPage from './pages/student/StudentHistoryPage';
import StudentProfilePage from './pages/student/StudentProfilePage';

// Host Pages
import HostDashboard from './pages/host/HostDashboard';
import HostQuizzesPage from './pages/host/HostQuizzesPage';
import QuizFormPage from './pages/host/QuizFormPage';
import HostQuizResultsPage from './pages/host/HostQuizResultsPage';
import HostLiveLobbyPage from './pages/host/HostLiveLobbyPage';
import HostLiveGamePage from './pages/host/HostLiveGamePage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminHostsPage from './pages/admin/AdminHostsPage';
import AdminQuizzesPage from './pages/admin/AdminQuizzesPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/explore" element={<ExploreQuizzesPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/join" element={<JoinLivePage />} />
            <Route path="/join/:pin" element={<JoinLivePage />} />
            <Route path="/live/:pin" element={<LivePlayPage />} />

            {/* Student Routes */}
            <Route
              path="/student/dashboard"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/quizzes"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentQuizzesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/quizzes/:id"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <QuizDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/quizzes/:id/attempt"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <QuizAttemptPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/results/:attemptId"
              element={
                <ProtectedRoute allowedRoles={['student', 'host', 'admin']}>
                  <QuizResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/history"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/student/profile"
              element={
                <ProtectedRoute allowedRoles={['student', 'host', 'admin']}>
                  <StudentProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Host Routes */}
            <Route
              path="/host/dashboard"
              element={
                <ProtectedRoute allowedRoles={['host']}>
                  <HostDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/host/quizzes"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <HostQuizzesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/host/quizzes/new"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <QuizFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/host/quizzes/:id/edit"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <QuizFormPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/host/quizzes/:id/results"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <HostQuizResultsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/host/live"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <HostLiveLobbyPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/host/live/:pin"
              element={
                <ProtectedRoute allowedRoles={['host', 'admin']}>
                  <HostLiveGamePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/hosts"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminHostsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/quizzes"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminQuizzesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
