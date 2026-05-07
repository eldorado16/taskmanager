import React, { useState } from 'react';
import { useAuth } from '../App';
import { api } from '../data/dummy';
import { User, Mail, Shield, Lock, Check, AlertCircle, Camera, Edit2 } from 'lucide-react';

export default function Profile() {
  const { user, setUser } = useAuth();

  // Profile edit state
  const [editMode, setEditMode] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMsg, setSaveMsg] = useState(null);

  // Password change state
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg] = useState(null);

  const showMsg = (setter, msg, type = 'success') => {
    setter({ msg, type });
    setTimeout(() => setter(null), 3500);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaveLoading(true);
    try {
      const updated = await api.updateProfile(user.id, { name: name.trim() });
      setUser(updated);
      setEditMode(false);
      showMsg(setSaveMsg, 'Profile updated successfully!');
    } catch (err) {
      showMsg(setSaveMsg, err.message, 'error');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPwd.length < 6) {
      showMsg(setPwdMsg, 'New password must be at least 6 characters.', 'error');
      return;
    }
    setPwdLoading(true);
    try {
      await api.changePassword(user.id, currentPwd, newPwd);
      setCurrentPwd(''); setNewPwd('');
      showMsg(setPwdMsg, 'Password changed successfully!');
    } catch (err) {
      showMsg(setPwdMsg, err.message, 'error');
    } finally {
      setPwdLoading(false);
    }
  };

  const MsgBanner = ({ msg }) => msg ? (
    <div className="mb-4 p-3 rounded-md flex items-start gap-2 text-sm"
      style={{
        backgroundColor: msg.type === 'success' ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
        color: msg.type === 'success' ? 'var(--status-success)' : 'var(--status-error)',
        border: `1px solid ${msg.type === 'success' ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.25)'}`
      }}>
      {msg.type === 'success' ? <Check size={15} style={{ flexShrink: 0, marginTop: '1px' }} /> : <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />}
      <span>{msg.msg}</span>
    </div>
  ) : null;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '640px' }}>
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-1">My Profile</h2>
        <p className="text-secondary">Manage your personal information and account settings.</p>
      </div>

      {/* Profile Card */}
      <div className="card glass mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <img src={user?.avatar} alt={user?.name}
              style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--border-strong)' }} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 className="text-lg font-semibold">{user?.name}</h3>
            <p className="text-sm text-secondary mb-2">{user?.email}</p>
            <span className={`badge ${user?.role === 'admin' ? 'badge-info' : 'badge-success'}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              {user?.role === 'admin' ? <Shield size={12} /> : <User size={12} />}
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </span>
          </div>
          <button className="btn btn-secondary" onClick={() => { setEditMode(v => !v); setSaveMsg(null); }}>
            <Edit2 size={15} /> {editMode ? 'Cancel' : 'Edit'}
          </button>
        </div>

        <MsgBanner msg={saveMsg} />

        {/* Info rows */}
        {!editMode ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { icon: <User size={16} />, label: 'Full Name', value: user?.name },
              { icon: <Mail size={16} />, label: 'Email', value: user?.email },
              { icon: <Shield size={16} />, label: 'Role', value: user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) },
              { icon: <User size={16} />, label: 'Member Since', value: user?.joinedAt || 'N/A' },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.75rem 1rem', backgroundColor: 'var(--bg-app)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                <span style={{ color: 'var(--text-tertiary)', display: 'flex', flexShrink: 0 }}>{icon}</span>
                <span className="text-sm text-secondary" style={{ width: '120px', flexShrink: 0 }}>{label}</span>
                <span className="text-sm font-medium">{value}</span>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleSaveProfile}>
            <div className="input-group mb-4">
              <label className="input-label">Full Name</label>
              <input type="text" className="input-field" value={name}
                onChange={e => setName(e.target.value)} required minLength={2} />
            </div>
            <div className="input-group mb-6">
              <label className="input-label">Email Address</label>
              <input type="email" className="input-field" value={user?.email} disabled
                style={{ opacity: 0.5, cursor: 'not-allowed' }} />
              <span className="text-xs text-tertiary mt-1">Email cannot be changed.</span>
            </div>
            <button type="submit" className="btn btn-primary" disabled={saveLoading}>
              {saveLoading ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        )}
      </div>

      {/* Change Password Card */}
      <div className="card glass">
        <h3 className="text-lg font-semibold mb-2">Change Password</h3>
        <p className="text-sm text-secondary mb-6">Use a strong, unique password to protect your account.</p>

        <MsgBanner msg={pwdMsg} />

        <form onSubmit={handleChangePassword}>
          <div className="input-group">
            <label className="input-label">Current Password</label>
            <div className="relative">
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input type="password" className="input-field" style={{ paddingLeft: '2.5rem' }}
                placeholder="••••••••" value={currentPwd}
                onChange={e => setCurrentPwd(e.target.value)} required />
            </div>
          </div>
          <div className="input-group mb-6">
            <label className="input-label">New Password</label>
            <div className="relative">
              <Lock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }} />
              <input type="password" className="input-field" style={{ paddingLeft: '2.5rem' }}
                placeholder="Min. 6 characters" value={newPwd}
                onChange={e => setNewPwd(e.target.value)} required minLength={6} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={pwdLoading}>
            {pwdLoading ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
