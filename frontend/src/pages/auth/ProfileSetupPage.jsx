import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function ProfileSetupPage() {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const handleCompleteProfile = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      return setError('Name must be at least 2 characters long.');
    }
    
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/complete-profile', { name });
      if (res.data.success) {
        updateUser(res.data.user);
        navigate('/dashboard'); // Go to topics dashboard
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">👋</div>
          <h1>Welcome!</h1>
          <p>Let's complete your profile to get started.</p>
        </div>

        <form onSubmit={handleCompleteProfile}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              className="input-field"
              type="text"
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
            {error && <p className="error-msg">⚠ {error}</p>}
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading || name.trim().length < 2}>
            {loading ? <><span className="spinner" /> Saving...</> : 'Start Practice →'}
          </button>
        </form>
      </div>
    </div>
  );
}
