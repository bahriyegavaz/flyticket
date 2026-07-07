import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      return setError('Please fill in all fields!');
    }

    setLoading(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed.');
    }
    setLoading(false);
  };

  if (user) {
    return (
      <div className="container" style={{ paddingTop: 'var(--spacing-2xl)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="card" style={{ maxWidth: '520px', width: '100%', textAlign: 'center' }}>
          <h1 style={{ marginBottom: 'var(--spacing-md)' }}>You are already signed in</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>{user.first_name} {user.last_name}</p>
          <Link className="btn btn-primary" to="/">Go Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)', padding: 'var(--spacing-lg)' }}>
      <form className="card" onSubmit={handleSubmit} style={{ maxWidth: '460px', width: '100%', border: 'none', boxShadow: 'var(--shadow-xl)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
          <div style={{ fontSize: '40px', marginBottom: 'var(--spacing-md)' }}>👤</div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--spacing-sm)' }}>User Login</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign in to autofill your booking details</p>
        </div>

        <div style={{ display: 'grid', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)' }}>
          <div className="form-group">
            <label>Email</label>
            <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@example.com" type="email" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" type="password" />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading} style={{ fontWeight: '700' }}>
            {loading ? '🔄 Signing in...' : '🚪 Sign In'}
          </button>
        </div>

        <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
          <Link className="btn btn-secondary btn-block" to="/register">Create an account</Link>
          <Link className="btn btn-secondary btn-block" to="/">← Back to Home</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;