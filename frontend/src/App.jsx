import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthFlow from './pages/auth/AuthFlow';
import ProfileSetupPage from './pages/auth/ProfileSetupPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import DashboardPage from './pages/dashboard/DashboardPage';
import QuizPage from './pages/quiz/QuizPage';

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

          {/* Protected - requires login AND completed profile */}
          <Route element={<ProtectedRoute requireProfile={true} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/quiz/:topicId" element={<QuizPage />} />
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
