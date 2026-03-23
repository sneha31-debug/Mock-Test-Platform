import { useState, useEffect } from 'react';
import API from '../../services/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([API.get('/admin/stats'), API.get('/admin/users')])
      .then(([statsRes, usersRes]) => {
        setStats(statsRes.data.stats);
        setStudents(usersRes.data.students.slice(0, 5)); // recent 5 for preview
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="admin-loading">Loading dashboard...</div>;

  // Compute most-active students for the table
  const sorted = [...students].sort((a, b) => b.totalAttempts - a.totalAttempts);

  return (
    <div>
      <div className="admin-page-title">📊 Dashboard Overview</div>
      <div className="admin-page-sub">Platform-wide stats and recent activity</div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon">👥</div>
          <div className="admin-stat-value">{stats?.totalUsers ?? 0}</div>
          <div className="admin-stat-label">Total Students</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon">📝</div>
          <div className="admin-stat-value">{stats?.totalQuizzes ?? 0}</div>
          <div className="admin-stat-label">Quizzes Attempted</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-icon">🎯</div>
          <div className="admin-stat-value">{stats?.avgAccuracy ?? 0}%</div>
          <div className="admin-stat-label">Platform Average Accuracy</div>
        </div>
      </div>

      <div className="admin-table-card">
        <div className="admin-table-header">📈 Top Active Students</div>
        {sorted.length === 0 ? (
          <div style={{ padding: '24px', color: '#64748b' }}>No students have taken any quizzes yet.</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Phone</th>
                <th>Quizzes Done</th>
                <th>Avg Accuracy</th>
                <th>Last Active</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(s => (
                <tr key={s._id}>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.phone}</td>
                  <td><span className="admin-badge admin-badge-blue">{s.totalAttempts}</span></td>
                  <td>
                    <span className={`admin-badge ${s.avgAccuracy >= 60 ? 'admin-badge-green' : 'admin-badge-gray'}`}>
                      {s.avgAccuracy}%
                    </span>
                  </td>
                  <td>{s.lastAttempt ? new Date(s.lastAttempt).toLocaleDateString('en-IN') : 'Never'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
