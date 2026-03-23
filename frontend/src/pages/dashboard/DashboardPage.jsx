import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import TopicCard from '../../components/dashboard/TopicCard';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await API.get('/topics');
        if (res.data.success) {
          setTopics(res.data.topics);
        }
      } catch (err) {
        setError('Failed to load topics.');
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="header-brand">
          <div className="logo-icon-small">🎯</div>
          <h2>MockTest</h2>
        </div>
        
        <div className="header-user">
          <span className="welcome-text">Hey, <strong>{user?.name}</strong>!</span>
          <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => navigate('/profile')}>
            👤 My Profile
          </button>
          <button className="btn-logout" onClick={logout}>Sign Out</button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-hero">
          <h1>What do you want to learn today?</h1>
          <p>Select a topic to generate an AI-powered quiz.</p>
        </div>

        {loading ? (
          <div className="loading-state">
            <span className="spinner" style={{ width: '40px', height: '40px', borderTopColor: 'var(--primary)' }} />
          </div>
        ) : error ? (
          <div className="error-state">⚠ {error}</div>
        ) : (
          <div className="topic-grid">
            {topics.map(topic => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
