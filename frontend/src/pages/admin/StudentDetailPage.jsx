import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../../services/api';

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedAttempt, setExpandedAttempt] = useState(null);

  useEffect(() => {
    API.get(`/admin/users/${id}`)
      .then(res => setStudent(res.data.student))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="admin-loading">Loading student data...</div>;
  if (!student) return <div className="admin-loading">Student not found.</div>;

  const history = [...(student.quizHistory || [])].sort(
    (a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt)
  );
  const totalAttempts = history.length;
  const avgAccuracy = totalAttempts > 0
    ? Math.round(history.reduce((s, h) => s + (h.accuracy || 0), 0) / totalAttempts)
    : 0;

  return (
    <div>
      <button className="admin-back-btn" onClick={() => navigate('/admin/students')}>
        ← Back to Students
      </button>

      <div className="admin-page-title">👤 {student.name || 'Unnamed Student'}</div>
      <div className="admin-page-sub">📱 {student.phone} &nbsp;•&nbsp; Joined {new Date(student.createdAt).toLocaleDateString('en-IN')}</div>

      <div className="admin-stats-grid" style={{ marginBottom: 32 }}>
        <div className="admin-stat-card">
          <div className="admin-stat-icon">📝</div>
          <div className="admin-stat-value">{totalAttempts}</div>
          <div className="admin-stat-label">Quizzes Attempted</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon">🎯</div>
          <div className="admin-stat-value">{avgAccuracy}%</div>
          <div className="admin-stat-label">Average Accuracy</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon">🏆</div>
          <div className="admin-stat-value">
            {totalAttempts > 0 ? Math.max(...history.map(h => h.score || 0)) : 0}
          </div>
          <div className="admin-stat-label">Best Score (pts)</div>
        </div>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-header">📋 Quiz Attempt History</div>
        {history.length === 0 ? (
          <div style={{ padding: '24px', color: '#64748b' }}>This student has not taken any quizzes yet.</div>
        ) : (
          history.map((attempt, idx) => (
            <div key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', cursor: 'pointer' }}
                onClick={() => setExpandedAttempt(expandedAttempt === idx ? null : idx)}
              >
                <div>
                  <span style={{ fontWeight: 700, color: '#e2e8f0' }}>{attempt.topic?.toUpperCase() || 'General'}</span>
                  <span style={{ marginLeft: 14, color: '#94a3b8', fontSize: 13 }}>
                    {new Date(attempt.attemptedAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span className={`admin-badge ${attempt.accuracy >= 60 ? 'admin-badge-green' : 'admin-badge-gray'}`}>
                    {attempt.accuracy ?? 0}% accuracy
                  </span>
                  <span className="admin-badge admin-badge-blue">{attempt.score}/{attempt.totalQuestions}</span>
                  <span style={{ color: '#64748b' }}>{expandedAttempt === idx ? '▲' : '▼'}</span>
                </div>
              </div>

              {expandedAttempt === idx && attempt.questions?.length > 0 && (
                <div style={{ padding: '0 20px 20px' }}>
                  {attempt.questions.map((q, qIdx) => {
                    const userAns = attempt.userAnswers?.[qIdx];
                    const isCorrect = userAns === q.correctIndex;
                    return (
                      <div key={qIdx} className={`admin-q-card ${isCorrect ? 'admin-q-card-correct' : 'admin-q-card-wrong'}`}>
                        <div className="admin-q-title">{qIdx + 1}. {q.question}</div>
                        <div className="admin-q-correct">✅ Correct: {q.options?.[q.correctIndex]}</div>
                        {!isCorrect && (
                          <div className="admin-q-wrong">
                            ❌ Student answered: {userAns != null ? q.options?.[userAns] : 'Skipped'}
                          </div>
                        )}
                        {q.explanation && <div style={{ marginTop: 8, fontSize: 12, color: '#94a3b8' }}>{q.explanation}</div>}
                      </div>
                    );
                  })}
                </div>
              )}
              {expandedAttempt === idx && (!attempt.questions || attempt.questions.length === 0) && (
                <div style={{ padding: '0 20px 20px', color: '#64748b', fontSize: 13 }}>
                  Detailed question data was not saved for this older attempt.
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
