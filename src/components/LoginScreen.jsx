import { useState } from 'react';
import { ShieldCheck, Phone, Lock, User, AlertCircle, Sparkles } from 'lucide-react';
import { loginWithPhone, registerWithPhone } from '../data/store';

export default function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res =
      mode === 'login'
        ? loginWithPhone(phone, password)
        : registerWithPhone(phone, password, name);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    onLogin(res.user);
  };

  const fillDemo = () => {
    setMode('login');
    setPhone('+919876543210');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand-header">
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="brand-title">TrustCheck</div>
            <div className="brand-subtitle">Verify phone numbers, view vouches &amp; report scammers</div>
          </div>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="auth-phone">
              Phone Number
            </label>
            <div className="input-wrap">
              <Phone size={16} className="input-icon" />
              <input
                id="auth-phone"
                type="tel"
                className="input-field input-with-icon mono"
                placeholder="+919876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />
            </div>
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-name">
                Full Name *
              </label>
              <div className="input-wrap">
                <User size={16} className="input-icon" />
                <input
                  id="auth-name"
                  type="text"
                  className="input-field input-with-icon"
                  placeholder="Rohan Verma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Password
            </label>
            <div className="input-wrap">
              <Lock size={16} className="input-icon" />
              <input
                id="auth-password"
                type="password"
                className="input-field input-with-icon"
                placeholder="Enter password (min 4 chars)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            {mode === 'login' ? 'Login with Phone Number' : 'Create Account & Continue'}
          </button>
        </form>

        <div className="demo-box">
          <span>Demo: <strong className="mono">+919876543210</strong> / <strong className="mono">password123</strong></span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemo}>
            <Sparkles size={14} />
            Fill Demo
          </button>
        </div>
      </div>
    </div>
  );
}
