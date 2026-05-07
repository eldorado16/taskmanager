import React, { useState, useEffect } from 'react';
import { api } from '../data/dummy';
import { useAuth } from '../App';
import { CheckCircle2, Clock, AlertTriangle, FolderKanban, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats,       setStats]       = useState({ totalTasks:0, done:0, inProgress:0, todo:0, totalProjects:0, activeProjects:0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [allTasks, projects] = await Promise.all([api.getTasks(), api.getProjects()]);
        const myTasks = user?.role === 'admin' ? allTasks : allTasks.filter(t => t.assigneeId === user?.id);
        setStats({
          totalTasks:     myTasks.length,
          done:           myTasks.filter(t => t.status === 'done').length,
          inProgress:     myTasks.filter(t => t.status === 'in-progress').length,
          todo:           myTasks.filter(t => t.status === 'todo').length,
          totalProjects:  projects.length,
          activeProjects: projects.filter(p => p.status === 'active').length,
        });
        setRecentTasks(myTasks.slice(0, 6));
      } finally { setLoading(false); }
    };
    load();
  }, [user]);

  if (loading) return <div className="text-secondary">Loading dashboard…</div>;

  const statCards = [
    { label:'Total Tasks',      value: stats.totalTasks,     icon: <FolderKanban size={22}/>, color:'var(--status-info)',    bg:'var(--status-info-bg)' },
    { label:'Completed',        value: stats.done,           icon: <CheckCircle2 size={22}/>, color:'var(--status-success)', bg:'var(--status-success-bg)' },
    { label:'In Progress',      value: stats.inProgress,     icon: <TrendingUp   size={22}/>, color:'var(--accent-primary)', bg:'rgba(99,102,241,0.1)' },
    { label:'Pending (To Do)',  value: stats.todo,           icon: <Clock        size={22}/>, color:'var(--status-warning)', bg:'var(--status-warning-bg)' },
  ];

  const statusBadge = { 'done':'badge-success', 'in-progress':'badge-info', 'todo':'badge-warning' };
  const statusLabel = { 'done':'Done', 'in-progress':'In Progress', 'todo':'To Do' };
  const priorityColor = { critical:'var(--status-error)', high:'var(--status-warning)', medium:'var(--status-info)', low:'var(--status-success)' };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-1">
          {user?.role === 'admin' ? 'Admin Dashboard' : 'My Dashboard'}
        </h2>
        <p className="text-secondary">
          {user?.role === 'admin'
            ? 'Overview of all projects and tasks across your team.'
            : `Showing tasks assigned to you, ${user?.name?.split(' ')[0]}.`}
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid mb-8">
        {statCards.map(s => (
          <div key={s.label} className="card glass" style={{ display:'flex', alignItems:'center', gap:'1rem' }}>
            <div style={{ padding:'0.75rem', backgroundColor:s.bg, color:s.color, borderRadius:'var(--radius-md)', display:'flex', flexShrink:0 }}>
              {s.icon}
            </div>
            <div>
              <p className="text-secondary text-sm font-medium">{s.label}</p>
              <p style={{ fontSize:'1.75rem', fontWeight:700, lineHeight:1.2 }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Project stats (admin only) */}
      {user?.role === 'admin' && (
        <div className="flex gap-4 mb-8 flex-wrap">
          <div className="card glass flex items-center gap-3" style={{ flex:'0 0 auto' }}>
            <div style={{ padding:'0.6rem', backgroundColor:'rgba(99,102,241,0.1)', color:'var(--accent-primary)', borderRadius:'var(--radius-md)', display:'flex' }}>
              <FolderKanban size={20}/>
            </div>
            <div>
              <p className="text-secondary text-xs">Total Projects</p>
              <p className="text-xl font-bold">{stats.totalProjects}</p>
            </div>
          </div>
          <div className="card glass flex items-center gap-3" style={{ flex:'0 0 auto' }}>
            <div style={{ padding:'0.6rem', backgroundColor:'var(--status-success-bg)', color:'var(--status-success)', borderRadius:'var(--radius-md)', display:'flex' }}>
              <TrendingUp size={20}/>
            </div>
            <div>
              <p className="text-secondary text-xs">Active Projects</p>
              <p className="text-xl font-bold">{stats.activeProjects}</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent tasks table */}
      <div className="card glass">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-base">{user?.role === 'admin' ? 'Recent Tasks (All)' : 'My Tasks'}</h3>
          <span className="badge badge-info">{recentTasks.length}</span>
        </div>

        {recentTasks.length === 0 ? (
          <div style={{ textAlign:'center', padding:'2.5rem', color:'var(--text-secondary)' }}>
            <AlertTriangle size={36} style={{ margin:'0 auto 0.75rem', opacity:0.4 }}/>
            <p>{user?.role === 'admin' ? 'No tasks exist yet.' : 'No tasks assigned to you yet.'}</p>
          </div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.875rem' }}>
              <thead>
                <tr style={{ borderBottom:'1px solid var(--border-subtle)' }}>
                  {['Task','Project','Assignee','Priority','Status','Due'].map(h => (
                    <th key={h} style={{ paddingBottom:'0.75rem', textAlign:'left', color:'var(--text-secondary)', fontWeight:500, whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentTasks.map(task => (
                  <tr key={task.id} style={{ borderBottom:'1px solid var(--border-subtle)' }}>
                    <td style={{ padding:'0.875rem 0.5rem 0.875rem 0', fontWeight:500, maxWidth:'200px' }}>
                      <p style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{task.title}</p>
                    </td>
                    <td style={{ padding:'0.875rem 0.75rem', color:'var(--text-secondary)', whiteSpace:'nowrap' }}>{task.project?.name || '—'}</td>
                    <td style={{ padding:'0.875rem 0.75rem' }}>
                      {task.assignee ? (
                        <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                          <img src={task.assignee.avatar} alt="" style={{ width:'24px', height:'24px', borderRadius:'50%', objectFit:'cover', flexShrink:0 }}/>
                          <span style={{ whiteSpace:'nowrap', color:'var(--text-secondary)' }}>{task.assignee.name}</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td style={{ padding:'0.875rem 0.75rem' }}>
                      <span style={{ fontSize:'0.72rem', padding:'2px 8px', borderRadius:'4px', border:'1px solid', borderColor: priorityColor[task.priority], color: priorityColor[task.priority] }}>
                        {task.priority}
                      </span>
                    </td>
                    <td style={{ padding:'0.875rem 0.75rem' }}>
                      <span className={`badge ${statusBadge[task.status] || 'badge-warning'}`}>
                        {statusLabel[task.status] || task.status}
                      </span>
                    </td>
                    <td style={{ padding:'0.875rem 0 0.875rem 0.75rem', color:'var(--text-secondary)', whiteSpace:'nowrap' }}>{task.dueDate || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
