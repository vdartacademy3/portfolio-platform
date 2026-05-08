import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn, UserPlus, Sparkles, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';

export function AuthPage({ showNotice }) {
  const { setToken, setRefreshToken } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'register') {
        await apiRequest('/api/auth/register/', { method: 'POST', body: form });
        showNotice('Account created! You can now log in.');
        setMode('login');
        setForm((prev) => ({ ...prev, email: '' }));
        return;
      }
      const data = await apiRequest('/api/auth/login/', {
        method: 'POST',
        body: { username: form.username, password: form.password },
      });
      setToken(data.access);
      setRefreshToken(data.refresh);
      showNotice('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      showNotice(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg,#0d1117 0%,#0d1f1a 50%,#0d1117 100%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center,rgba(0,212,170,0.08) 0%,transparent 70%)' }} />

      <style>{`
        .auth-input {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.06);
          color: #ffffff;
          outline: none;
          font-size: 0.875rem;
          font-family: inherit;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .auth-input::placeholder { color: rgba(255,255,255,0.3); }
        .auth-input:focus {
          border-color: #00d4aa;
          box-shadow: 0 0 0 3px rgba(0,212,170,0.2);
        }
        .auth-input-pw {
          padding-right: 3rem;
        }
        @keyframes auth-spin { to { transform: rotate(360deg); } }
        .auth-spinner {
          width: 1rem; height: 1rem;
          border-radius: 50%;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: #fff;
          animation: auth-spin 0.8s linear infinite;
          display: inline-block;
        }
      `}</style>

      <div className="relative z-10 w-full max-w-md px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div
              className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
              style={{ background: 'linear-gradient(135deg,#00d4aa,#06b6d4)', boxShadow: '0 0 40px rgba(0,212,170,0.3)' }}
            >
              <Sparkles size={28} className="text-white" />
            </div>
            <h1 className="text-2xl font-black text-white">Portfolio Studio</h1>
            <p className="text-sm mt-1" style={{ color: '#94a3b8' }}>Build your professional portfolio</p>
          </div>

          {/* Card */}
          <div
            className="rounded-2xl p-8"
            style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            {/* Tab switcher */}
            <div className="flex rounded-xl p-1 mb-6" style={{ background: 'rgba(255,255,255,0.05)' }}>
              {[{ id: 'login', label: 'Sign In' }, { id: 'register', label: 'Sign Up' }].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className="flex-1 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={{
                    background: mode === m.id ? '#00d4aa' : 'transparent',
                    color: mode === m.id ? '#fff' : '#94a3b8',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

              {/* Username */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.375rem' }}>
                  Username
                </label>
                <input
                  className="auth-input"
                  placeholder="your_username"
                  value={form.username}
                  onChange={update('username')}
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                />
              </div>

              {/* Email — hidden in login mode but always mounted */}
              <div style={{ display: mode === 'register' ? 'block' : 'none' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.375rem' }}>
                  Email
                </label>
                <input
                  className="auth-input"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={update('email')}
                  required={mode === 'register'}
                  autoComplete="email"
                />
              </div>

              {/* Password */}
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, color: '#cbd5e1', marginBottom: '0.375rem' }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="auth-input auth-input-pw"
                    type={showPw ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={update('password')}
                    required
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    style={{
                      position: 'absolute', right: '0.75rem', top: '50%',
                      transform: 'translateY(-50%)', background: 'none',
                      border: 'none', cursor: 'pointer', color: '#64748b',
                      display: 'flex', alignItems: 'center', padding: '0.25rem',
                    }}
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.25rem', padding: '0.75rem' }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    <span className="auth-spinner" />
                    {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                    {mode === 'login' ? <LogIn size={16} /> : <UserPlus size={16} />}
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                  </span>
                )}
              </button>
            </form>

            <p className="text-center text-sm mt-4" style={{ color: '#64748b' }}>
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                style={{ color: '#00d4aa', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              >
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

          <p className="text-center text-xs mt-6" style={{ color: '#475569' }}>
            <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#94a3b8'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#475569'; }}
            >
              ← Back to Gallery
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
