import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', city: '', state: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-16">
      <p className="eyebrow text-center">Join the swap</p>
      <h1 className="mt-2 text-center text-3xl">Create your account</h1>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-4 p-6">
        {error && <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">{error}</p>}

        <div>
          <label className="mb-1 block text-sm font-medium text-ink/70">Full name</label>
          <input required className="input-field" value={form.name} onChange={update('name')} placeholder="Priya Sharma" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink/70">Email</label>
          <input type="email" required className="input-field" value={form.email} onChange={update('email')} placeholder="you@example.com" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">City</label>
            <input className="input-field" value={form.city} onChange={update('city')} placeholder="Mumbai" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ink/70">State</label>
            <input className="input-field" value={form.state} onChange={update('state')} placeholder="Maharashtra" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink/70">Password</label>
          <input type="password" required className="input-field" value={form.password} onChange={update('password')} placeholder="At least 8 characters" />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink/60">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-fern-dark hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
