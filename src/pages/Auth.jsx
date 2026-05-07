import React, { useState } from 'react';
import { useAuth } from '../App';
import { Zap, Mail, Lock, User, Shield, AlertCircle, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export default function Auth() {
  const { login, register } = useAuth();
  const [view, setView] = useState('login'); // 'login' | 'signup'

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLoginPwd, setShowLoginPwd] = useState(false);

  // Signup state
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState('member');
  const [signupError, setSignupError] = useState('');
  const [signupLoading, setSignupLoading] = useState(false);
  const [showSignupPwd, setShowSignupPwd] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    try {
      await login(loginEmail, loginPassword);
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setSignupError('');
    if (signupPassword.length < 6) {
      setSignupError('Password must be at least 6 characters.');
      return;
    }
    setSignupLoading(true);
    try {
      await register({ name: signupName, email: signupEmail, password: signupPassword, role: signupRole });
    } catch (err) {
      setSignupError(err.message);
    } finally {
      setSignupLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', backgroundColor: 'var(--bg-app)' }}>
      {/* Background orbs */}
      <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-20%', right: '-10%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '440px', margin: '1rem', padding: '2.5rem', position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '52px', height: '52px', borderRadius: '14px', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', marginBottom: '1rem' }}>
            <Zap color="white" size={26} />
          </div>
          <h1 className="text-2xl font-bold mb-1">TaskFlow</h1>
          <p className="text-secondary text-sm">{view === 'login' ? 'Sign in to your workspace' : 'Create your account'}</p>
        </div>

        {/* ── LOGIN FORM ── */}
        {view === 'login' && (
          <>
            <form onSubmit={handleLogin}>
              {loginError && (
                <div className="mb-4 p-3 rounded-md flex items-start gap-2 text-sm" style={{ backgroundColor: 'var(--status-error-bg)', color: 'var(--status-error)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="input-group">
                <label className="input-label">Email Address</label>
                <div className="relative">
                  <Mail size={17} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input type="email" className="input-field" style={{ paddingLeft: '2.5rem' }}
                    placeholder="admin@test.com" value={loginEmail}
                    onChange={e => setLoginEmail(e.target.value)} required />
                </div>
              </div>

              <div className="input-group mb-6">
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock size={17} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input type={showLoginPwd ? 'text' : 'password'} className="input-field"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem' }}
                    placeholder="password123" value={loginPassword}
                    onChange={e => setLoginPassword(e.target.value)} required />
                  <button type="button" onClick={() => setShowLoginPwd(v => !v)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', display: 'flex' }}>
                    {showLoginPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ padding: '0.75rem', fontSize: '0.9375rem' }} disabled={loginLoading}>
                {loginLoading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <p className="text-center text-sm text-secondary mt-6">
              Don't have an account?{' '}
              <button onClick={() => { setView('signup'); setLoginError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-primary)', fontWeight: 600 }}>
                Create Account
              </button>
            </p>

            {/* Demo credentials */}
            <div className="mt-6 pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs text-center text-tertiary mb-3">Demo Accounts (password: password123)</p>
              <div className="flex flex-col gap-2">
                <button type="button" className="btn btn-secondary" style={{ justifyContent: 'flex-start', fontSize: '0.8125rem' }}
                  onClick={() => { setLoginEmail('admin@test.com'); setLoginPassword('password123'); }}>
                  <span className="badge badge-info mr-2">Admin</span> admin@test.com
                </button>
                <button type="button" className="btn btn-secondary" style={{ justifyContent: 'flex-start', fontSize: '0.8125rem' }}
                  onClick={() => { setLoginEmail('member1@test.com'); setLoginPassword('password123'); }}>
                  <span className="badge badge-success mr-2">Member</span> member1@test.com
                </button>
              </div>
            </div>
          </>
        )}

        {/* ── SIGNUP FORM ── */}
        {view === 'signup' && (
          <>
            <form onSubmit={handleSignup}>
              {signupError && (
                <div className="mb-4 p-3 rounded-md flex items-start gap-2 text-sm" style={{ backgroundColor: 'var(--status-error-bg)', color: 'var(--status-error)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{signupError}</span>
                </div>
              )}

              <div className="input-group">
                <label className="input-label">Full Name</label>
                <div className="relative">
                  <User size={17} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input type="text" className="input-field" style={{ paddingLeft: '2.5rem' }}
                    placeholder="John Doe" value={signupName}
                    onChange={e => setSignupName(e.target.value)} required minLength={2} />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Email Address</label>
                <div className="relative">
                  <Mail size={17} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input type="email" className="input-field" style={{ paddingLeft: '2.5rem' }}
                    placeholder="you@example.com" value={signupEmail}
                    onChange={e => setSignupEmail(e.target.value)} required />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Password</label>
                <div className="relative">
                  <Lock size={17} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
                  <input type={showSignupPwd ? 'text' : 'password'} className="input-field"
                    style={{ paddingLeft: '2.5rem', paddingRight: '2.75rem' }}
                    placeholder="Min. 6 characters" value={signupPassword}
                    onChange={e => setSignupPassword(e.target.value)} required />
                  <button type="button" onClick={() => setShowSignupPwd(v => !v)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', display: 'flex' }}>
                    {showSignupPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="input-group mb-6">
                <label className="input-label">Role</label>
                <div className="relative">
                  <Shield size={17} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)', pointerEvents: 'none' }} />
                  <select className="input-field" style={{ paddingLeft: '2.5rem', cursor: 'pointer' }}
                    value={signupRole} onChange={e => setSignupRole(e.target.value)}>
                    <option value="member">Member — Can view & update tasks</option>
                    <option value="admin">Admin — Full access</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ padding: '0.75rem', fontSize: '0.9375rem' }} disabled={signupLoading}>
                {signupLoading ? 'Creating Account…' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-secondary mt-6">
              Already have an account?{' '}
              <button onClick={() => { setView('login'); setSignupError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--accent-primary)', fontWeight: 600 }}>
                Sign In
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
