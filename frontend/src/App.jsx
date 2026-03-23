import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthFlow from './pages/auth/AuthFlow';
import ProfileSetupPage from './pages/auth/ProfileSetupPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import AdminRoute from './components/auth/AdminRoute';
import DashboardPage from './pages/dashboard/DashboardPage';
import QuizPage from './pages/quiz/QuizPage';
import QuizResultPage from './pages/quiz/QuizResultPage';
import ProfilePage from './pages/profile/ProfilePage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import StudentsPage from './pages/admin/StudentsPage';
import StudentDetailPage from './pages/admin/StudentDetailPage';
import TopicManagerPage from './pages/admin/TopicManagerPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth Flow (Login & OTP) */}
          <Route path="/auth" element={<AuthFlow />} />

          {/* Protected - requires login, but profile must be INCOMPLETE to see this */}
          <Route element={<ProtectedRoute requireProfile={false} />}>
            <Route path="/setup-profile" element={<ProfileSetupPage />} />
          </Route>

          {/* Admin-only routes */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/students" element={<StudentsPage />} />
              <Route path="/admin/students/:id" element={<StudentDetailPage />} />
              <Route path="/admin/topics" element={<TopicManagerPage />} />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            </Route>
          </Route>

          {/* Protected - requires login AND completed profile */}
          <Route element={<ProtectedRoute requireProfile={true} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/quiz/:topicId" element={<QuizPage />} />
            <Route path="/results/:topicId" element={<QuizResultPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

