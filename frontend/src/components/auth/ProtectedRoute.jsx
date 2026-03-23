import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ requireProfile = true }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-page" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <span className="spinner" style={{ width: '40px', height: '40px', borderTopColor: 'var(--primary)' }} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Admin users should always be on the admin panel, not the student dashboard
  if (user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (requireProfile && !user.isProfileComplete) {
    return <Navigate to="/setup-profile" replace />;
  }

  if (!requireProfile && user.isProfileComplete) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
