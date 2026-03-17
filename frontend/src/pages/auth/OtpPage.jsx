import { useState, useRef, useEffect } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function OtpPage({ phone, onVerified, onBack }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(30);
  const { login } = useAuth();
  const inputs = useRef([]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown === 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    if (val && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (paste.length === 6) {
      setOtp(paste.split(''));
      inputs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const otpStr = otp.join('');
    if (otpStr.length !== 6) return setError('Please enter the complete 6-digit OTP.');
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/verify-otp', { phone, otp: otpStr });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        onVerified(res.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.');
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setCountdown(30);
    setOtp(['', '', '', '', '', '']);
    setError('');
    await API.post('/auth/send-otp', { phone });
    inputs.current[0]?.focus();
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="logo-icon">📱</div>
          <h1>Verify OTP</h1>
          <p>Enter the 6-digit code sent to <strong style={{ color: 'var(--primary-light)' }}>+91 {phone}</strong></p>
        </div>

        <div className="form-group">
          <label>One-Time Password</label>
          <div className="otp-inputs" onPaste={handlePaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => (inputs.current[i] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e.target.value, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                autoFocus={i === 0}
              />
            ))}
          </div>
          {error && <p className="error-msg" style={{ justifyContent: 'center' }}>⚠ {error}</p>}
        </div>

        <button className="btn btn-primary" onClick={handleVerify} disabled={loading || otp.join('').length !== 6}>
          {loading ? <><span className="spinner" /> Verifying...</> : 'Verify & Continue →'}
        </button>

        <div className="resend-row">
          {countdown > 0
            ? `Resend OTP in ${countdown}s`
            : <><span>Didn't receive OTP? </span><button onClick={handleResend}>Resend</button></>}
        </div>

        <button className="btn btn-ghost" style={{ marginTop: '12px' }} onClick={onBack}>
          ← Change Number
        </button>
      </div>
    </div>
  );
}
