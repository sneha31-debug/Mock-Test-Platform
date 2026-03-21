import { useState } from 'react';
import API from '../../services/api';

export default function LoginPage({ onOtpSent }) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return setError('Enter a valid 10-digit Indian mobile number.');
    }
    setLoading(true);
    try {
      const res = await API.post('/auth/send-otp', { phone });
      if (res.data.success) {
        if (res.data.devOtp) {
          alert(`[DEVELOPMENT MODE]\nYour Mock OTP is: ${res.data.devOtp}\n\n(In production, this would be an actual SMS)`);
        }
        onOtpSent(phone);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">🎯</div>
          <h1>MockTest Pro</h1>
          <p>Ace your exams with AI-powered practice</p>
        </div>

        <form onSubmit={handleSendOtp}>
          <div className="form-group">
            <label>Mobile Number</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{
                padding: '14px 14px',
                background: 'var(--surface-2)',
                border: '1.5px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-secondary)',
                fontSize: '15px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
              }}>
                🇮🇳 +91
              </div>
              <input
                className="input-field"
                type="tel"
                placeholder="9876543210"
                value={phone}
                maxLength={10}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                autoFocus
              />
            </div>
            {error && <p className="error-msg">⚠ {error}</p>}
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading || phone.length !== 10}>
            {loading ? <><span className="spinner" /> Sending OTP...</> : 'Send OTP →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--text-muted)' }}>
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
}
