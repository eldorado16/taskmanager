import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { LayoutDashboard, FolderKanban, CheckSquare, Users, LogOut, Zap, Menu, X, UserCircle } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="app-container">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div className="mobile-overlay active" onClick={closeSidebar} />
      )}

      {/* Sidebar */}
      <aside className={`sidebar glass ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo" style={{ justifyContent: 'space-between' }}>
          <div className="flex items-center gap-3">
            <div className="sidebar-logo-icon"><Zap size={20} /></div>
            <span className="font-semibold text-lg">TaskFlow</span>
          </div>
          <button className="md-hidden" onClick={closeSidebar}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="text-xs font-semibold text-tertiary mb-2 uppercase tracking-wider px-3">Main</span>

          <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end onClick={closeSidebar}>
            <LayoutDashboard size={18} /><span>Dashboard</span>
          </NavLink>

          <NavLink to="/projects" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
            <FolderKanban size={18} /><span>Projects</span>
          </NavLink>

          <NavLink to="/tasks" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
            <CheckSquare size={18} /><span>Tasks</span>
          </NavLink>

          {user?.role === 'admin' && (
            <>
              <div className="mt-6 mb-2">
                <span className="text-xs font-semibold text-tertiary uppercase tracking-wider px-3">Admin</span>
              </div>
              <NavLink to="/team" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeSidebar}>
                <Users size={18} /><span>Team Members</span>
              </NavLink>
            </>
          )}
        </nav>

        {/* Sidebar Footer */}
        <div className="mt-auto pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
          <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={closeSidebar}
            style={{ marginBottom: '0.5rem' }}>
            <img src={user?.avatar} alt={user?.name}
              style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--border-strong)', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-secondary truncate capitalize">{user?.role}</p>
            </div>
          </NavLink>

          <button onClick={handleLogout} className="nav-item w-full" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--status-error)', width: '100%', textAlign: 'left' }}>
            <LogOut size={18} /><span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="topbar glass">
          <div className="flex items-center gap-3">
            <button className="md-hidden"
              onClick={() => setSidebarOpen(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', padding: '0.5rem' }}>
              <Menu size={22} />
            </button>
            <h1 className="text-lg font-semibold">Welcome back, {user?.name?.split(' ')[0]}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className={`badge ${user?.role === 'admin' ? 'badge-info' : 'badge-success'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
              {user?.role === 'admin' ? '⚡ Admin' : '👤 Member'}
            </span>
            <button onClick={() => navigate('/profile')} style={{ background: 'none', border: 'none', cursor: 'pointer' }} title="My Profile">
              <img src={user?.avatar} alt={user?.name}
                style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--border-strong)', display: 'block' }} />
            </button>
          </div>
        </header>

        <div className="content-area">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
