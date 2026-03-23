import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/admin/users')
      .then(res => setStudents(res.data.students))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = students.filter(s =>
    (s.name || '').toLowerCase().includes(search.toLowerCase()) ||
    s.phone.includes(search)
  );

  if (loading) return <div className="admin-loading">Loading students...</div>;

  return (
    <div>
      <div className="admin-page-title">👥 All Students</div>
      <div className="admin-page-sub">{students.length} registered students on the platform</div>

      <input
        className="admin-input"
        placeholder="🔍  Search by name or phone..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ width: '380px', marginBottom: '20px' }}
      />

      <div className="admin-table-card">
        <div className="admin-table-header">📋 Student Directory</div>
        {filtered.length === 0 ? (
          <div style={{ padding: '24px', color: '#64748b' }}>No students found matching "{search}".</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Profile</th>
                <th>Quizzes</th>
                <th>Avg Accuracy</th>
                <th>Last Active</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s._id} onClick={() => navigate(`/admin/students/${s._id}`)}>
                  <td><strong style={{ color: '#e2e8f0' }}>{s.name || 'Unnamed'}</strong></td>
                  <td>{s.phone}</td>
                  <td>
                    <span className={`admin-badge ${s.isProfileComplete ? 'admin-badge-green' : 'admin-badge-gray'}`}>
                      {s.isProfileComplete ? 'Complete' : 'Pending'}
                    </span>
                  </td>
                  <td>{s.totalAttempts}</td>
                  <td>
                    <span className={`admin-badge ${s.avgAccuracy >= 60 ? 'admin-badge-green' : 'admin-badge-gray'}`}>
                      {s.avgAccuracy}%
                    </span>
                  </td>
                  <td>{s.lastAttempt ? new Date(s.lastAttempt).toLocaleDateString('en-IN') : 'Never'}</td>
                  <td>
                    <button
                      className="admin-btn admin-btn-outline"
                      style={{ padding: '6px 14px', fontSize: '12px' }}
                      onClick={e => { e.stopPropagation(); navigate(`/admin/students/${s._id}`); }}
                    >
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
