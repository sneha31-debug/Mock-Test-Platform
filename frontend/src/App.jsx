import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthFlow from './pages/auth/AuthFlow';
import ProfileSetupPage from './pages/auth/ProfileSetupPage';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Placeholder for Dashboard (Phase 3)
function Dashboard() {
  return (
    <div className="auth-page" style={{ flexDirection: 'column', gap: '20px' }}>
      <h1>🎯 Topics Dashboard</h1>
      <p style={{ color: 'var(--text-secondary)' }}>Coming soon in Phase 3...</p>
      
      {/* Temporary logout for testing */}
      <button 
        className="btn btn-ghost" 
        style={{ maxWidth: '200px' }}
        onClick={() => {
          localStorage.removeItem('token');
          window.location.href = '/auth';
        }}
      >
        Sign Out
      </button>
    </div>
  );
}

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
            <Route path="/dashboard" element={<Dashboard />} />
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
