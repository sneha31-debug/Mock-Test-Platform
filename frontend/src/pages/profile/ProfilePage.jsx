import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const TOPIC_NAMES = {
  gk: 'General Knowledge',
  science: 'Science and Nature',
  math: 'Mathematics',
  history: 'History',
  tech: 'Technology',
  english: 'English Language',
  geo: 'Geography',
  current: 'Current Affairs'
};

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (refreshUser) refreshUser();
  }, []);

  if (!user) return null;

  const history = user.quizHistory || [];
  const totalTaken = history.length;
  
  const avgAccuracy = totalTaken > 0 
    ? Math.round(history.reduce((acc, curr) => acc + curr.accuracy, 0) / totalTaken)
    : 0;

  const totalScore = history.reduce((acc, curr) => acc + curr.score, 0);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="header-brand" style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <div className="logo-icon-small">🎯</div>
          <h2>MockTest</h2>
        </div>
        
        <div className="header-user">
          <button className="btn-ghost" onClick={() => navigate('/dashboard')}>← Back to Topics</button>
          <button className="btn-logout" onClick={logout}>Sign Out</button>
        </div>
      </header>

      <main className="profile-main">
        <div className="profile-hero">
          <div className="profile-avatar">{user.name.charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <h1>{user.name}</h1>
            <p>Phone: +91 {user.phone}</p>
          </div>
          <button className="btn btn-outline" style={{ marginLeft: 'auto' }} onClick={() => alert('Phase 8: Edit Profile coming soon!')}>
            Edit Profile
          </button>
        </div>

        <section className="profile-stats">
          <h2>Overall Performance</h2>
          <div className="results-summary-cards" style={{ justifyContent: 'flex-start' }}>
            <div className="summary-card">
              <span className="summary-label">Quizzes Taken</span>
              <span className="summary-value" style={{ color: 'var(--primary-light)' }}>{totalTaken}</span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Avg. Accuracy</span>
              <span className="summary-value" style={{ color: avgAccuracy >= 70 ? 'var(--success)' : 'var(--warning)' }}>
                {avgAccuracy}%
              </span>
            </div>
            <div className="summary-card">
              <span className="summary-label">Total Points</span>
              <span className="summary-value">{totalScore}</span>
            </div>
          </div>
        </section>

        <section className="profile-history">
          <h2>Attempt History</h2>
          
          {history.length === 0 ? (
            <div className="empty-history">
              <p>You haven't taken any mock tests yet.</p>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Start Practicing</button>
            </div>
          ) : (
            <div className="history-list">
              {[...history].reverse().map((attempt, idx) => {
                const hasDetails = attempt.questions && attempt.questions.length > 0;
                
                return (
                  <div 
                    key={idx} 
                    className="history-item"
                    style={{ cursor: hasDetails ? 'pointer' : 'default', position: 'relative' }}
                    onClick={() => {
                      if (hasDetails) {
                        navigate(`/results/${attempt.topic}`, {
                          state: {
                            score: attempt.score,
                            total: attempt.totalQuestions,
                            timeLeft: (15 * 60) - attempt.timeTaken,
                            questions: attempt.questions,
                            userAnswers: attempt.userAnswers,
                            isHistory: true
                          }
                        });
                      }
                    }}
                  >
                    <div className="history-topic">
                      <h3>{TOPIC_NAMES[attempt.topic] || attempt.topic}</h3>
                      <span className="history-date">{formatDate(attempt.attemptedAt)}</span>
                      {hasDetails && <span style={{fontSize: '11px', color: 'var(--primary)', marginLeft: '8px', fontWeight: 'bold'}}>VIEW REPORT →</span>}
                    </div>
                    <div className="history-metrics">
                      <div className="h-metric">
                        <span className="hm-label">Score</span>
                        <span className="hm-value">{attempt.score}/{attempt.totalQuestions}</span>
                      </div>
                      <div className="h-metric">
                        <span className="hm-label">Accuracy</span>
                        <span className="hm-value" style={{ color: attempt.accuracy >= 70 ? 'var(--success)' : 'var(--error)' }}>
                          {attempt.accuracy}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
