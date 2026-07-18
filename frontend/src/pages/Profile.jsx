import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: user.name || '', phone: user.phone || '', address: user.address || '',
    city: user.city || '', state: user.state || '', pincode: user.pincode || '',
    bio: user.bio || '', profilePhoto: user.profilePhoto || '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await authApi.updateProfile(form);
      updateUser(res.data.user);
      setMessage('Profile updated');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await authApi.deleteAccount();
    logout();
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Account</p>
      <h1 className="mt-2 text-3xl">Your profile</h1>

      <form onSubmit={handleSave} className="card mt-8 space-y-4 p-6">
        {message && <p className="rounded-lg bg-fern/10 px-4 py-2 text-sm text-fern-dark">{message}</p>}

        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-fern/15 font-display text-2xl text-fern-dark">
            {user.name?.[0]}
          </div>
          <div>
            <p className="font-semibold text-ink">{user.email}</p>
            <p className="text-xs text-ink/50">{user.role === 'admin' ? 'Administrator' : 'Member'} · {user.rewardPoints || 0} reward points</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Name"><input className="input-field" value={form.name} onChange={update('name')} /></Field>
          <Field label="Phone"><input className="input-field" value={form.phone} onChange={update('phone')} /></Field>
        </div>

        <Field label="Address"><input className="input-field" value={form.address} onChange={update('address')} /></Field>

        <div className="grid grid-cols-3 gap-4">
          <Field label="City"><input className="input-field" value={form.city} onChange={update('city')} /></Field>
          <Field label="State"><input className="input-field" value={form.state} onChange={update('state')} /></Field>
          <Field label="Pincode"><input className="input-field" value={form.pincode} onChange={update('pincode')} /></Field>
        </div>

        <Field label="Profile photo URL"><input className="input-field" value={form.profilePhoto} onChange={update('profilePhoto')} /></Field>
        <Field label="Bio"><textarea rows={3} className="input-field" value={form.bio} onChange={update('bio')} /></Field>

        <button type="submit" disabled={saving} className="btn-primary w-full">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      <div className="card mt-6 p-6">
        <h3 className="font-semibold text-ink">Delete account</h3>
        <p className="mt-1 text-sm text-ink/60">This deactivates your account. This action cannot be undone from the app.</p>
        {!confirmDelete ? (
          <button onClick={() => setConfirmDelete(true)} className="btn-outline-clay mt-4">Delete my account</button>
        ) : (
          <div className="mt-4 flex gap-3">
            <button onClick={handleDelete} className="rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700">
              Confirm delete
            </button>
            <button onClick={() => setConfirmDelete(false)} className="btn-secondary">Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink/70">{label}</label>
      {children}
    </div>
  );
}
