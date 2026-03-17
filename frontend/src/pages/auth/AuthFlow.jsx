import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoginPage from './LoginPage';
import OtpPage from './OtpPage';

// A flow manager for the Auth pages
export default function AuthFlow() {
  const { user } = useAuth();
  const [step, setStep] = useState('LOGIN'); // LOGIN | OTP
  const [phone, setPhone] = useState('');

  // If user is already authenticated and has completed profile, redirect
  if (user) {
    if (user.isProfileComplete) return <Navigate to="/dashboard" replace />;
    return <Navigate to="/setup-profile" replace />;
  }

  return (
    <>
      {step === 'LOGIN' && (
        <LoginPage 
          onOtpSent={(enteredPhone) => {
            setPhone(enteredPhone);
            setStep('OTP');
          }} 
        />
      )}
      {step === 'OTP' && (
        <OtpPage 
          phone={phone} 
          onVerified={(userData) => { /* AuthContext handles this internally */ }}
          onBack={() => setStep('LOGIN')}
        />
      )}
    </>
  );
}
