import React, { useState, useEffect } from 'react';
import { api } from '../data/dummy';
import { useAuth } from '../App';
import { Plus, Folder, X, AlertCircle, Eye, Trash2, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

// ── reusable modal wrapper ────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:'fixed', inset:0, zIndex:1000, backgroundColor:'rgba(0,0,0,0.65)', backdropFilter:'blur(6px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card glass animate-fade-in" style={{ width:'100%', maxWidth:'520px', padding:'2rem', maxHeight:'90vh', overflowY:'auto' }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="btn btn-ghost" style={{ padding:'0.4rem' }}><X size={20}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── status badge helper ───────────────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = { active: 'badge-info', planning: 'badge-warning', completed: 'badge-success', paused: 'badge-error' };
  return <span className={`badge ${map[status] || 'badge-info'}`}>{status}</span>;
}

// ── task status pill ──────────────────────────────────────────────────────────
function TaskStatusPill({ status }) {
  const map = { 'todo': ['badge-warning','To Do'], 'in-progress': ['badge-info','In Progress'], 'done': ['badge-success','Done'] };
  const [cls, label] = map[status] || ['badge-warning','To Do'];
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [members,  setMembers]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [toast,    setToast]    = useState(null);

  // modals
  const [showAddProject,  setShowAddProject]  = useState(false);
  const [detailProject,   setDetailProject]   = useState(null); // project obj for detail view
  const [detailTasks,     setDetailTasks]     = useState([]);
  const [detailLoading,   setDetailLoading]   = useState(false);
  const [showAddTask,     setShowAddTask]      = useState(false); // inside detail modal

  // add-project form
  const [pForm,    setPForm]    = useState({ name:'', description:'', dueDate:'', status:'planning' });
  const [pErr,     setPErr]     = useState('');
  const [pLoading, setPLoading] = useState(false);

  // add-task form (inside detail)
  const [tForm,    setTForm]    = useState({ title:'', description:'', assigneeId:'', priority:'medium', dueDate:'' });
  const [tErr,     setTErr]     = useState('');
  const [tLoading, setTLoading] = useState(false);

  const showToast = (msg, type='success') => { setToast({ msg, type }); setTimeout(()=>setToast(null), 3000); };

  const load = async () => {
    try {
      const [p, m] = await Promise.all([api.getProjects(), api.getUsers()]);
      setProjects(p); setMembers(m);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  // Open project detail
  const openDetail = async (project) => {
    setDetailProject(project);
    setDetailLoading(true);
    const tasks = await api.getTasks(project.id);
    setDetailTasks(tasks);
    setDetailLoading(false);
  };

  const refreshDetail = async (projectId) => {
    const [tasks, projs] = await Promise.all([api.getTasks(projectId), api.getProjects()]);
    setDetailTasks(tasks);
    const updated = projs.find(p => p.id === projectId);
    if (updated) setDetailProject(updated);
    setProjects(projs);
  };

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleAddProject = async (e) => {
    e.preventDefault(); setPErr(''); setPLoading(true);
    try {
      await api.createProject(pForm);
      setPForm({ name:'', description:'', dueDate:'', status:'planning' });
      setShowAddProject(false);
      await load();
      showToast('Project created!');
    } catch(err) { setPErr(err.message); }
    finally { setPLoading(false); }
  };

  const handleDeleteProject = async (p) => {
    if (!window.confirm(`Delete project "${p.name}" and all its tasks?`)) return;
    await api.deleteProject(p.id);
    await load();
    showToast('Project deleted.');
  };

  const handleAddTask = async (e) => {
    e.preventDefault(); setTErr(''); setTLoading(true);
    try {
      await api.createTask({ ...tForm, projectId: detailProject.id });
      setTForm({ title:'', description:'', assigneeId:'', priority:'medium', dueDate:'' });
      setShowAddTask(false);
      await refreshDetail(detailProject.id);
      showToast('Task added!');
    } catch(err) { setTErr(err.message); }
    finally { setTLoading(false); }
  };

  const handleUpdateTaskStatus = async (taskId, status) => {
    await api.updateTaskStatus(taskId, status);
    await refreshDetail(detailProject.id);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await api.deleteTask(taskId);
    await refreshDetail(detailProject.id);
    showToast('Task removed.');
  };

  if (loading) return <div className="text-secondary">Loading projects…</div>;

  const isAdmin = user?.role === 'admin';
  const priorityColors = { critical:'var(--status-error)', high:'var(--status-warning)', medium:'var(--status-info)', low:'var(--status-success)' };

  return (
    <div className="animate-fade-in">
      {/* Toast */}
      {toast && (
        <div style={{ position:'fixed', top:'1.5rem', right:'1.5rem', zIndex:9999, padding:'0.75rem 1.25rem', borderRadius:'10px', display:'flex', alignItems:'center', gap:'0.5rem', backgroundColor: toast.type==='success'?'var(--status-success-bg)':'var(--status-error-bg)', color: toast.type==='success'?'var(--status-success)':'var(--status-error)', border:`1px solid ${toast.type==='success'?'rgba(16,185,129,0.3)':'rgba(239,68,68,0.3)'}`, boxShadow:'var(--shadow-lg)', animation:'fadeIn 0.3s ease' }}>
          <span className="text-sm font-medium">{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-1">Projects</h2>
          <p className="text-secondary">{projects.length} project{projects.length !== 1 ? 's' : ''} total.</p>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => { setShowAddProject(true); setPErr(''); }}>
            <Plus size={18}/> New Project
          </button>
        )}
      </div>

      {/* Project Grid */}
      {projects.length === 0 ? (
        <div className="card glass text-center" style={{ padding:'3rem', color:'var(--text-secondary)' }}>
          <Folder size={48} style={{ margin:'0 auto 1rem', opacity:0.4 }} />
          <p className="font-medium">No projects yet.</p>
          {isAdmin && <p className="text-sm mt-2">Click "New Project" to get started.</p>}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(project => (
            <div key={project.id} className="card glass flex flex-col">
              <div className="flex items-start justify-between mb-4">
                <div style={{ padding:'0.625rem', backgroundColor:'rgba(99,102,241,0.1)', color:'var(--accent-primary)', borderRadius:'var(--radius-md)', display:'flex' }}>
                  <Folder size={22}/>
                </div>
                <StatusBadge status={project.status}/>
              </div>

              <h3 className="font-semibold text-base mb-1">{project.name}</h3>
              <p className="text-sm text-secondary mb-4 flex-1" style={{ lineHeight:'1.6' }}>{project.description}</p>

              {/* Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-secondary">Progress</span>
                  <span className="font-semibold">{project.progress}%</span>
                </div>
                <div style={{ width:'100%', height:'6px', backgroundColor:'var(--bg-surface-active)', borderRadius:'var(--radius-full)', overflow:'hidden' }}>
                  <div style={{ width:`${project.progress}%`, height:'100%', background:'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius:'var(--radius-full)', transition:'width 0.5s ease' }}/>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4" style={{ borderTop:'1px solid var(--border-subtle)' }}>
                <span className="text-xs text-tertiary">Due: {project.dueDate}</span>
                <div className="flex gap-2">
                  {isAdmin && (
                    <button onClick={() => handleDeleteProject(project)} className="btn btn-ghost" style={{ color:'var(--status-error)', padding:'0.4rem 0.6rem', fontSize:'0.75rem' }}>
                      <Trash2 size={14}/>
                    </button>
                  )}
                  <button onClick={() => openDetail(project)} className="btn btn-secondary" style={{ padding:'0.4rem 0.9rem', fontSize:'0.8rem' }}>
                    <Eye size={14}/> View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Add Project Modal ─────────────────────────────────────────────── */}
      {showAddProject && (
        <Modal title="Create New Project" onClose={() => setShowAddProject(false)}>
          <form onSubmit={handleAddProject}>
            {pErr && <div className="mb-4 p-3 rounded-md text-sm flex gap-2" style={{ backgroundColor:'var(--status-error-bg)', color:'var(--status-error)' }}><AlertCircle size={15}/> {pErr}</div>}
            <div className="input-group">
              <label className="input-label">Project Name *</label>
              <input className="input-field" type="text" placeholder="e.g. Website Redesign" required
                value={pForm.name} onChange={e => setPForm(f=>({...f, name:e.target.value}))} />
            </div>
            <div className="input-group">
              <label className="input-label">Description *</label>
              <textarea className="input-field" rows={3} placeholder="What is this project about?"
                style={{ resize:'vertical' }} required
                value={pForm.description} onChange={e => setPForm(f=>({...f, description:e.target.value}))} />
            </div>
            <div className="input-group">
              <label className="input-label">Status</label>
              <select className="input-field" value={pForm.status} onChange={e => setPForm(f=>({...f, status:e.target.value}))}>
                <option value="planning">Planning</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
              </select>
            </div>
            <div className="input-group mb-6">
              <label className="input-label">Due Date *</label>
              <input className="input-field" type="date" required
                value={pForm.dueDate} onChange={e => setPForm(f=>({...f, dueDate:e.target.value}))} />
            </div>
            <div className="flex gap-3">
              <button type="button" className="btn btn-secondary" style={{ flex:1 }} onClick={() => setShowAddProject(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex:1 }} disabled={pLoading}>{pLoading ? 'Creating…' : 'Create Project'}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* ─── Project Detail Modal ──────────────────────────────────────────── */}
      {detailProject && (
        <div style={{ position:'fixed', inset:0, zIndex:1000, backgroundColor:'rgba(0,0,0,0.65)', backdropFilter:'blur(6px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}
          onClick={e => e.target === e.currentTarget && setDetailProject(null)}>
          <div className="card glass animate-fade-in" style={{ width:'100%', maxWidth:'680px', padding:'2rem', maxHeight:'90vh', display:'flex', flexDirection:'column' }}>

            {/* Detail Header */}
            <div className="flex items-start justify-between mb-2">
              <div style={{ flex:1 }}>
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h3 className="text-xl font-bold">{detailProject.name}</h3>
                  <StatusBadge status={detailProject.status}/>
                </div>
                <p className="text-sm text-secondary">{detailProject.description}</p>
              </div>
              <button onClick={() => setDetailProject(null)} className="btn btn-ghost" style={{ padding:'0.4rem', marginLeft:'1rem', flexShrink:0 }}><X size={20}/></button>
            </div>

            {/* Meta row */}
            <div className="flex gap-4 flex-wrap mb-4 mt-4">
              {[['Due Date', detailProject.dueDate], ['Created', detailProject.createdAt], ['Progress', `${detailProject.progress}%`]].map(([k,v]) => (
                <div key={k} style={{ backgroundColor:'var(--bg-app)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-subtle)', padding:'0.5rem 1rem' }}>
                  <p className="text-xs text-tertiary mb-0.5">{k}</p>
                  <p className="text-sm font-semibold">{v}</p>
                </div>
              ))}
            </div>

            {/* Progress bar */}
            <div style={{ width:'100%', height:'6px', backgroundColor:'var(--bg-surface-active)', borderRadius:'var(--radius-full)', overflow:'hidden', marginBottom:'1.5rem' }}>
              <div style={{ width:`${detailProject.progress}%`, height:'100%', background:'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))', borderRadius:'var(--radius-full)', transition:'width 0.5s ease' }}/>
            </div>

            {/* Tasks section */}
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold">Tasks ({detailTasks.length})</h4>
              {isAdmin && (
                <button className="btn btn-primary" style={{ padding:'0.4rem 0.9rem', fontSize:'0.8rem' }}
                  onClick={() => { setShowAddTask(true); setTErr(''); }}>
                  <Plus size={14}/> Add Task
                </button>
              )}
            </div>

            {/* Task list */}
            <div style={{ overflowY:'auto', flex:1, marginRight:'-0.5rem', paddingRight:'0.5rem' }}>
              {detailLoading ? (
                <p className="text-secondary text-sm">Loading tasks…</p>
              ) : detailTasks.length === 0 ? (
                <div style={{ textAlign:'center', padding:'2rem', color:'var(--text-secondary)' }}>
                  <p>No tasks yet.{isAdmin ? ' Add one above.' : ''}</p>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem' }}>
                  {detailTasks.map(task => (
                    <div key={task.id} style={{ backgroundColor:'var(--bg-app)', borderRadius:'var(--radius-md)', border:'1px solid var(--border-subtle)', padding:'1rem' }}>
                      <div className="flex items-start justify-between gap-2">
                        <div style={{ flex:1 }}>
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <p className="font-medium text-sm">{task.title}</p>
                            <span style={{ fontSize:'0.7rem', padding:'1px 6px', borderRadius:'4px', border:'1px solid', borderColor: priorityColors[task.priority] || 'transparent', color: priorityColors[task.priority] }}>
                              {task.priority}
                            </span>
                          </div>
                          {task.description && <p className="text-xs text-secondary mb-2">{task.description}</p>}
                          <div className="flex items-center gap-3 flex-wrap">
                            {task.assignee && (
                              <div className="flex items-center gap-1.5">
                                <img src={task.assignee.avatar} alt="" style={{ width:'18px', height:'18px', borderRadius:'50%', objectFit:'cover' }}/>
                                <span className="text-xs text-secondary">{task.assignee.name}</span>
                              </div>
                            )}
                            {task.dueDate && <span className="text-xs text-tertiary">📅 {task.dueDate}</span>}
                          </div>
                        </div>

                        {/* Status selector — visible to all */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <select
                            value={task.status}
                            onChange={e => handleUpdateTaskStatus(task.id, e.target.value)}
                            style={{ backgroundColor:'var(--bg-surface-hover)', border:'1px solid var(--border-strong)', color:'var(--text-primary)', borderRadius:'var(--radius-sm)', padding:'0.3rem 0.5rem', fontSize:'0.75rem', cursor:'pointer' }}>
                            <option value="todo">To Do</option>
                            <option value="in-progress">In Progress</option>
                            <option value="done">Done</option>
                          </select>
                          {isAdmin && (
                            <button onClick={() => handleDeleteTask(task.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--status-error)', display:'flex', padding:'0.2rem' }}>
                              <Trash2 size={15}/>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── Add Task Modal (inside detail) ───────────────────────────────── */}
      {showAddTask && detailProject && (
        <Modal title={`Add Task to "${detailProject.name}"`} onClose={() => setShowAddTask(false)}>
          <form onSubmit={handleAddTask}>
            {tErr && <div className="mb-4 p-3 rounded-md text-sm flex gap-2" style={{ backgroundColor:'var(--status-error-bg)', color:'var(--status-error)' }}><AlertCircle size={15}/> {tErr}</div>}
            <div className="input-group">
              <label className="input-label">Task Title *</label>
              <input className="input-field" type="text" placeholder="e.g. Design landing page" required
                value={tForm.title} onChange={e => setTForm(f=>({...f, title:e.target.value}))} />
            </div>
            <div className="input-group">
              <label className="input-label">Description</label>
              <textarea className="input-field" rows={2} placeholder="Optional details…" style={{ resize:'vertical' }}
                value={tForm.description} onChange={e => setTForm(f=>({...f, description:e.target.value}))} />
            </div>
            <div className="input-group">
              <label className="input-label">Assign To *</label>
              <select className="input-field" required value={tForm.assigneeId} onChange={e => setTForm(f=>({...f, assigneeId:e.target.value}))}>
                <option value="">— Select member —</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name} ({m.role})</option>)}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input-field" value={tForm.priority} onChange={e => setTForm(f=>({...f, priority:e.target.value}))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="input-group mb-6">
              <label className="input-label">Due Date *</label>
              <input className="input-field" type="date" required
                value={tForm.dueDate} onChange={e => setTForm(f=>({...f, dueDate:e.target.value}))} />
            </div>
            <div className="flex gap-3">
              <button type="button" className="btn btn-secondary" style={{ flex:1 }} onClick={() => setShowAddTask(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" style={{ flex:1 }} disabled={tLoading}>{tLoading ? 'Adding…' : 'Add Task'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
