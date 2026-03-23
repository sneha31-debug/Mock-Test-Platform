import { useState, useEffect } from 'react';
import API from '../../services/api';

const EMOJI_OPTIONS = ['📚', '🔬', '🌍', '🏛️', '💻', '📐', '🗺️', '📰', '🎨', '🎭', '⚽', '🍎', '🛠️', '🧪', '🌐'];

export default function TopicManagerPage() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ topicId: '', name: '', icon: '📚', color: '#6C63FF', description: '' });

  const refresh = () => {
    API.get('/admin/topics').then(res => setTopics(res.data.topics)).catch(console.error);
  };

  useEffect(() => {
    refresh();
    setLoading(false);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await API.post('/admin/topics', form);
      setShowModal(false);
      setForm({ topicId: '', name: '', icon: '📚', color: '#6C63FF', description: '' });
      refresh();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create topic');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (topicId) => {
    if (!window.confirm(`Delete topic "${topicId}"? Students cannot practice this topic anymore.`)) return;
    await API.delete(`/admin/topics/${topicId}`).catch(console.error);
    refresh();
  };

  if (loading) return <div className="admin-loading">Loading topics...</div>;

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div className="admin-page-title">📋 Manage Topics</div>
          <div className="admin-page-sub">{topics.length} topics available to students</div>
        </div>
        <button className="admin-btn admin-btn-primary" onClick={() => setShowModal(true)}>
          + Add New Topic
        </button>
      </div>

      <div className="admin-topics-grid">
        {topics.map(t => (
          <div className="admin-topic-card" key={t.topicId}>
            <div className="admin-topic-card-left">
              <div className="admin-topic-card-icon" style={{ fontSize: 34 }}>{t.icon}</div>
              <div>
                <div className="admin-topic-card-name">{t.name}</div>
                <div className="admin-topic-card-id">{t.topicId}</div>
                {t.description && <div style={{ fontSize: 12, color: '#64748b', marginTop: 4, maxWidth: 140 }}>{t.description}</div>}
              </div>
            </div>
            <button
              className="admin-btn admin-btn-danger"
              style={{ padding: '6px 12px', fontSize: 12 }}
              onClick={() => handleDelete(t.topicId)}
            >
              🗑
            </button>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-title">➕ Add New Topic</div>
            <form className="admin-form" onSubmit={handleCreate}>
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Topic ID (no spaces) *</label>
                  <input
                    className="admin-input"
                    placeholder="e.g. chemistry"
                    required
                    value={form.topicId}
                    onChange={e => setForm(f => ({ ...f, topicId: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Topic Name *</label>
                  <input
                    className="admin-input"
                    placeholder="e.g. Chemistry"
                    required
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Icon (pick one)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {EMOJI_OPTIONS.map(em => (
                    <button
                      key={em} type="button"
                      onClick={() => setForm(f => ({ ...f, icon: em }))}
                      style={{
                        padding: '6px 10px', fontSize: 18, borderRadius: 8, cursor: 'pointer',
                        border: `2px solid ${form.icon === em ? '#7c3aed' : 'transparent'}`,
                        background: form.icon === em ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.05)'
                      }}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Accent Color</label>
                  <input
                    type="color" style={{ width: '100%', height: 40, borderRadius: 8, border: 'none', cursor: 'pointer', background: 'transparent' }}
                    value={form.color}
                    onChange={e => setForm(f => ({ ...f, color: e.target.value }))}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Description (optional)</label>
                <input
                  className="admin-input"
                  placeholder="Short description for students"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>

              {error && <div style={{ color: '#fca5a5', fontSize: 13 }}>⚠️ {error}</div>}

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="admin-btn admin-btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                  {saving ? 'Creating...' : '✓ Create Topic'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
