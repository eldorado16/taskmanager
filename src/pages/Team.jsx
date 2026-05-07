import React, { useState, useEffect } from 'react';
import { api } from '../data/dummy';
import { useAuth } from '../App';
import { Users, Mail, Shield, User, Plus, Trash2, X, AlertCircle, Check } from 'lucide-react';

export default function Team() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(null);

  // Add member form
  const [form, setForm] = useState({ name: '', email: '', role: 'member' });
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchMembers = async () => {
    try {
      const data = await api.getUsers();
      setMembers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);
    try {
      await api.addUser(form);
      setForm({ name: '', email: '', role: 'member' });
      setShowModal(false);
      await fetchMembers();
      showToast('Team member added successfully!');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleRemove = async (memberId, memberName) => {
    if (memberId === user?.id) {
      showToast("You can't remove yourself.", 'error');
      return;
    }
    if (!window.confirm(`Remove ${memberName} from the team?`)) return;
    try {
      await api.removeUser(memberId);
      await fetchMembers();
      showToast(`${memberName} removed.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <div className="text-secondary">Loading team members…</div>;

  return (
    <div className="animate-fade-in">
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', top: '1.5rem', right: '1.5rem', zIndex: 9999,
          padding: '0.75rem 1.25rem', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.5rem',
          backgroundColor: toast.type === 'success' ? 'var(--status-success-bg)' : 'var(--status-error-bg)',
          color: toast.type === 'success' ? 'var(--status-success)' : 'var(--status-error)',
          border: `1px solid ${toast.type === 'success' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
          boxShadow: 'var(--shadow-lg)', animation: 'fadeIn 0.3s ease'
        }}>
          {toast.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-1">Team Members</h2>
          <p className="text-secondary">{members.length} member{members.length !== 1 ? 's' : ''} in your workspace.</p>
        </div>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => { setShowModal(true); setFormError(''); }}>
            <Plus size={18} /> Add Member
          </button>
        )}
      </div>

      <div className="projects-grid">
        {members.map(member => (
          <div key={member.id} className="card glass" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1.25rem 1.5rem' }}>
            <img src={member.avatar} alt={member.name}
              style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '2px solid var(--border-strong)' }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="flex items-center gap-2 mb-1">
                <p className="font-semibold truncate">{member.name}</p>
                {member.id === user?.id && (
                  <span className="badge badge-info" style={{ fontSize: '0.65rem', padding: '1px 6px' }}>You</span>
                )}
              </div>
              <p className="text-sm text-secondary truncate mb-2">{member.email}</p>
              <span className={`badge ${member.role === 'admin' ? 'badge-info' : 'badge-success'}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                {member.role === 'admin' ? <Shield size={11} /> : <User size={11} />}
                {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
              </span>
            </div>
            {user?.role === 'admin' && member.id !== user?.id && (
              <button onClick={() => handleRemove(member.id, member.name)} className="btn btn-ghost"
                style={{ color: 'var(--status-error)', padding: '0.5rem', flexShrink: 0 }} title="Remove member">
                <Trash2 size={17} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Add Member Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }} onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="card glass animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '2rem' }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Add Team Member</h3>
              <button onClick={() => setShowModal(false)} className="btn btn-ghost" style={{ padding: '0.4rem' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAdd}>
              {formError && (
                <div className="mb-4 p-3 rounded-md flex items-start gap-2 text-sm"
                  style={{ backgroundColor: 'var(--status-error-bg)', color: 'var(--status-error)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <AlertCircle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{formError}</span>
                </div>
              )}
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <input type="text" className="input-field" placeholder="Jane Smith"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required minLength={2} />
              </div>
              <div className="input-group">
                <label className="input-label">Email Address</label>
                <input type="email" className="input-field" placeholder="jane@company.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
              <div className="input-group mb-6">
                <label className="input-label">Role</label>
                <select className="input-field" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <p className="text-xs text-secondary mb-4">Default password will be <strong>password123</strong>. Ask the member to change it.</p>
              <div className="flex gap-3">
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={formLoading}>
                  {formLoading ? 'Adding…' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
