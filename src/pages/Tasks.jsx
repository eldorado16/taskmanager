import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../data/dummy';
import { useAuth } from '../App';
import { Plus, Calendar, Flag, X, AlertCircle, Trash2 } from 'lucide-react';

const STATUS_OPTIONS = ['todo', 'in-progress', 'done'];
const STATUS_LABELS  = { 'todo': 'To Do', 'in-progress': 'In Progress', 'done': 'Done' };
const STATUS_BADGE   = { 'todo': 'badge-warning', 'in-progress': 'badge-info', 'done': 'badge-success' };
const PRIORITY_COLOR = { critical: 'var(--status-error)', high: 'var(--status-warning)', medium: 'var(--status-info)', low: 'var(--status-success)' };

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, zIndex:1000, backgroundColor:'rgba(0,0,0,0.65)', backdropFilter:'blur(6px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card glass animate-fade-in" style={{ width:'100%', maxWidth:'500px', padding:'2rem', maxHeight:'90vh', overflowY:'auto' }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding:'0.4rem' }}><X size={20}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Tasks() {
  const { user } = useAuth();
  const [tasks,    setTasks]    = useState([]);
  const [projects, setProjects] = useState([]);
  const [members,  setMembers]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [toast,    setToast]    = useState(null);
  const [showAdd,  setShowAdd]  = useState(false);
  const [filter,   setFilter]   = useState('all'); // all | my

  const [form,      setForm]      = useState({ projectId:'', title:'', description:'', assigneeId:'', priority:'medium', dueDate:'' });
  const [formErr,   setFormErr]   = useState('');
  const [formLoad,  setFormLoad]  = useState(false);

  const isAdmin = user?.role === 'admin';

  const showToast = (msg, type='success') => { setToast({ msg, type }); setTimeout(()=>setToast(null), 3000); };

  const load = useCallback(async () => {
    try {
      const [t, p, m] = await Promise.all([api.getTasks(), api.getProjects(), api.getUsers()]);
      setTasks(t); setProjects(p); setMembers(m);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleStatusChange = async (taskId, newStatus) => {
    await api.updateTaskStatus(taskId, newStatus);
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await api.deleteTask(taskId);
    setTasks(prev => prev.filter(t => t.id !== taskId));
    showToast('Task deleted.');
  };

  const handleAddTask = async (e) => {
    e.preventDefault(); setFormErr(''); setFormLoad(true);
    try {
      await api.createTask(form);
      setForm({ projectId:'', title:'', description:'', assigneeId:'', priority:'medium', dueDate:'' });
      setShowAdd(false);
      await load();
      showToast('Task created!');
    } catch(err) { setFormErr(err.message); }
    finally { setFormLoad(false); }
  };

  if (loading) return <div className="text-secondary">Loading tasks…</div>;

  // Filter tasks
  const visibleTasks = tasks.filter(t => {
    if (filter === 'my') return t.assigneeId === user?.id;
    return true;
  });

  const columns = STATUS_OPTIONS.map(s => ({ status: s, tasks: visibleTasks.filter(t => t.status === s) }));

  return (
    <div className="animate-fade-in" style={{ height:'100%', display:'flex', flexDirection:'column' }}>
      {/* Toast */}
      {toast && (
        <div style={{ position:'fixed', top:'1.5rem', right:'1.5rem', zIndex:9999, padding:'0.75rem 1.25rem', borderRadius:'10px', display:'flex', alignItems:'center', gap:'0.5rem', backgroundColor: toast.type==='success'?'var(--status-success-bg)':'var(--status-error-bg)', color: toast.type==='success'?'var(--status-success)':'var(--status-error)', border:`1px solid ${toast.type==='success'?'rgba(16,185,129,0.3)':'rgba(239,68,68,0.3)'}`, boxShadow:'var(--shadow-lg)' }}>
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6" style={{ flexShrink:0 }}>
        <div>
          <h2 className="text-2xl font-bold mb-1">Task Board</h2>
          <p className="text-secondary">Update task status using the dropdown on each card.</p>
        </div>
        <div className="flex items-center gap-3">
          {/* Filter */}
          <div className="flex" style={{ backgroundColor:'var(--bg-surface)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-subtle)', overflow:'hidden' }}>
            {['all','my'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ padding:'0.4rem 0.9rem', fontSize:'0.8125rem', fontWeight:500, border:'none', cursor:'pointer', backgroundColor: filter===f?'var(--accent-primary)':'transparent', color: filter===f?'white':'var(--text-secondary)', transition:'all 0.2s' }}>
                {f === 'all' ? 'All Tasks' : 'My Tasks'}
              </button>
            ))}
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => { setShowAdd(true); setFormErr(''); }}>
              <Plus size={18}/> Add Task
            </button>
          )}
        </div>
      </div>

      {/* Kanban Board */}
      <div style={{ display:'flex', gap:'1.25rem', flex:1, overflowX:'auto', paddingBottom:'1rem' }}>
        {columns.map(col => (
          <div key={col.status} style={{ flex:'1', minWidth:'300px', display:'flex', flexDirection:'column', backgroundColor:'rgba(24,24,27,0.4)', borderRadius:'var(--radius-lg)', padding:'1rem', border:'1px solid var(--border-subtle)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 style={{ fontWeight:600, fontSize:'0.9rem' }} className="capitalize">
                {STATUS_LABELS[col.status]}
              </h3>
              <span className={`badge ${STATUS_BADGE[col.status]}`}>{col.tasks.length}</span>
            </div>

            <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', flex:1, overflowY:'auto' }}>
              {col.tasks.length === 0 && (
                <div style={{ textAlign:'center', padding:'2rem 1rem', color:'var(--text-tertiary)', fontSize:'0.8125rem' }}>
                  No tasks here
                </div>
              )}
              {col.tasks.map(task => (
                <div key={task.id} className="card glass" style={{ padding:'1rem', cursor:'default' }}>
                  {/* Project tag */}
                  {task.project && (
                    <span style={{ fontSize:'0.7rem', backgroundColor:'rgba(255,255,255,0.06)', color:'var(--text-secondary)', padding:'2px 8px', borderRadius:'4px', display:'inline-block', marginBottom:'0.5rem' }}>
                      {task.project.name}
                    </span>
                  )}

                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p style={{ fontWeight:500, fontSize:'0.875rem', flex:1 }}>{task.title}</p>
                    <span style={{ fontSize:'0.68rem', padding:'2px 6px', borderRadius:'4px', border:'1px solid', borderColor: PRIORITY_COLOR[task.priority], color: PRIORITY_COLOR[task.priority], flexShrink:0 }}>
                      {task.priority}
                    </span>
                  </div>

                  {task.description && (
                    <p style={{ fontSize:'0.78rem', color:'var(--text-tertiary)', marginBottom:'0.75rem', lineHeight:1.5, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
                      {task.description}
                    </p>
                  )}

                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', borderTop:'1px solid var(--border-subtle)', paddingTop:'0.75rem', marginTop:'0.5rem', gap:'0.5rem', flexWrap:'wrap' }}>
                    {/* Assignee */}
                    <div style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
                      {task.assignee && <>
                        <img src={task.assignee.avatar} alt="" style={{ width:'20px', height:'20px', borderRadius:'50%', objectFit:'cover' }}/>
                        <span style={{ fontSize:'0.75rem', color:'var(--text-secondary)' }}>{task.assignee.name.split(' ')[0]}</span>
                      </>}
                      {task.dueDate && <span style={{ fontSize:'0.72rem', color:'var(--text-tertiary)' }}>· {task.dueDate}</span>}
                    </div>

                    {/* Status changer + delete */}
                    <div style={{ display:'flex', alignItems:'center', gap:'0.4rem' }}>
                      <select
                        value={task.status}
                        onChange={e => handleStatusChange(task.id, e.target.value)}
                        style={{ backgroundColor:'var(--bg-surface-hover)', border:'1px solid var(--border-strong)', color:'var(--text-primary)', borderRadius:'var(--radius-sm)', padding:'0.2rem 0.4rem', fontSize:'0.72rem', cursor:'pointer' }}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                      </select>
                      {isAdmin && (
                        <button onClick={() => handleDelete(task.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--status-error)', display:'flex', padding:'0.2rem' }}>
                          <Trash2 size={13}/>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ─── Add Task Modal ─────────────────────────────────────────────────── */}
      {showAdd && (
        <Modal title="Create New Task" onClose={() => setShowAdd(false)}>
          <form onSubmit={handleAddTask}>
            {formErr && <div className="mb-4 p-3 rounded-md text-sm flex gap-2" style={{ backgroundColor:'var(--status-error-bg)', color:'var(--status-error)' }}><AlertCircle size={15}/> {formErr}</div>}
            <div className="input-group">
              <label className="input-label">Project *</label>
              <select className="input-field" required value={form.projectId} onChange={e => setForm(f=>({...f, projectId:e.target.value}))}>
                <option value="">— Select project —</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Task Title *</label>
              <input className="input-field" type="text" placeholder="e.g. Design homepage hero" required
                value={form.title} onChange={e => setForm(f=>({...f, title:e.target.value}))} />
            </div>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea className="input-field" rows={2} style={{ resize:'vertical' }} placeholder="Optional details…"
                value={form.description} onChange={e => setForm(f=>({...f, description:e.target.value}))} />
            </div>
            <div className="input-group">
              <label className="input-label">Assign To *</label>
              <select className="input-field" required value={form.assigneeId} onChange={e => setForm(f=>({...f, assigneeId:e.target.value}))}>
                <option value="">— Select member —</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input-field" value={form.priority} onChange={e => setForm(f=>({...f, priority:e.target.value}))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="input-group mb-6">
              <label className="input-label">Due Date *</label>
              <input className="input-field" type="date" required
                value={form.dueDate} onChange={e => setForm(f=>({...f, dueDate:e.target.value}))} />
            </div>
            <div className="flex gap-3">
              <button type="button" className="btn btn-secondary" style={{ flex:1 }} onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex:1 }} disabled={formLoad}>{formLoad ? 'Creating…' : 'Create Task'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
