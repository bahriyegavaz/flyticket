import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const navigate = useNavigate();
  const { user, register } = useAuth();
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.first_name || !form.last_name || !form.email || !form.phone || !form.password) {
      return setError('Please fill in all fields!');
    }

    if (form.password !== form.confirm_password) {
      return setError('Passwords do not match!');
    }

    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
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
      <form className="card" onSubmit={handleSubmit} style={{ maxWidth: '520px', width: '100%', border: 'none', boxShadow: 'var(--shadow-xl)' }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-2xl)' }}>
          <div style={{ fontSize: '40px', marginBottom: 'var(--spacing-md)' }}>🧾</div>
          <h1 style={{ fontSize: 'var(--font-size-2xl)', marginBottom: 'var(--spacing-sm)' }}>Create Account</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Register to autofill your booking details</p>
        </div>

        <div style={{ display: 'grid', gap: 'var(--spacing-lg)', marginBottom: 'var(--spacing-lg)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
            <div className="form-group">
              <label>First Name</label>
              <input value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} placeholder="John" />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} placeholder="Doe" />
            </div>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@example.com" type="email" />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+90 5xx xxx xx xx" type="tel" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" type="password" />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input value={form.confirm_password} onChange={e => setForm({ ...form, confirm_password: e.target.value })} placeholder="••••••••" type="password" />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading} style={{ fontWeight: '700' }}>
            {loading ? '🔄 Creating...' : '✨ Create Account'}
          </button>
        </div>

        <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
          <Link className="btn btn-secondary btn-block" to="/login">I already have an account</Link>
          <Link className="btn btn-secondary btn-block" to="/">← Back to Home</Link>
        </div>
      </form>
    </div>
  );
}

export default Register;