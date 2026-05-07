// ── Persistent storage helpers ────────────────────────────────────────────────
const delay = (ms) => new Promise(r => setTimeout(r, ms));

const store = {
  get: (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }
};

// ── Seed data (only written once) ────────────────────────────────────────────
const SEED_USERS = [
  { id: 'u1', name: 'Admin User',  email: 'admin@test.com',   role: 'admin',  avatar: 'https://i.pravatar.cc/150?u=admin1', joinedAt: '2026-01-01' },
  { id: 'u2', name: 'Member One',  email: 'member1@test.com', role: 'member', avatar: 'https://i.pravatar.cc/150?u=mem1',   joinedAt: '2026-02-10' },
  { id: 'u3', name: 'Member Two',  email: 'member2@test.com', role: 'member', avatar: 'https://i.pravatar.cc/150?u=mem2',   joinedAt: '2026-03-15' },
];

const SEED_PROJECTS = [
  { id: 'p1', name: 'Website Redesign',   description: 'Redesigning the main landing page and improving UX/UI across all pages.', status: 'active',    progress: 65,  dueDate: '2026-06-01', createdAt: '2026-01-15' },
  { id: 'p2', name: 'Mobile App Launch',  description: 'React Native app for iOS and Android with full backend integration.',       status: 'planning',  progress: 20,  dueDate: '2026-07-15', createdAt: '2026-02-01' },
  { id: 'p3', name: 'Database Migration', description: 'Migrating legacy MySQL database to PostgreSQL with zero downtime.',          status: 'completed', progress: 100, dueDate: '2026-05-01', createdAt: '2026-01-05' },
];

const SEED_TASKS = [
  { id: 't1', projectId: 'p1', title: 'Create wireframes',       description: 'Figma wireframes for all homepage sections',              status: 'done',        assigneeId: 'u2', priority: 'high',     dueDate: '2026-05-10' },
  { id: 't2', projectId: 'p1', title: 'Implement UI Components', description: 'Build reusable React components based on design system',   status: 'in-progress', assigneeId: 'u2', priority: 'high',     dueDate: '2026-05-20' },
  { id: 't3', projectId: 'p1', title: 'Write Unit Tests',        description: 'Jest tests for all critical components',                   status: 'todo',        assigneeId: 'u3', priority: 'medium',   dueDate: '2026-05-25' },
  { id: 't4', projectId: 'p2', title: 'API Integration',         description: 'Connect mobile app with REST backend endpoints',           status: 'todo',        assigneeId: 'u3', priority: 'medium',   dueDate: '2026-06-15' },
  { id: 't5', projectId: 'p2', title: 'Push Notifications',      description: 'Implement FCM push notifications for iOS and Android',     status: 'todo',        assigneeId: 'u2', priority: 'high',     dueDate: '2026-07-01' },
  { id: 't6', projectId: 'p3', title: 'Data Validation',         description: 'Verify data integrity after migration scripts run',        status: 'done',        assigneeId: 'u1', priority: 'critical', dueDate: '2026-04-28' },
  { id: 't7', projectId: 'p3', title: 'Performance Benchmarks',  description: 'Run query benchmarks on Postgres vs MySQL',               status: 'done',        assigneeId: 'u1', priority: 'medium',   dueDate: '2026-04-20' },
];

const SEED_PASSWORDS = { u1: 'password123', u2: 'password123', u3: 'password123' };

// Initialise stores (only if not already set)
if (!localStorage.getItem('tms_users'))     store.set('tms_users', SEED_USERS);
if (!localStorage.getItem('tms_projects'))  store.set('tms_projects', SEED_PROJECTS);
if (!localStorage.getItem('tms_tasks'))     store.set('tms_tasks', SEED_TASKS);
if (!localStorage.getItem('tms_passwords')) store.set('tms_passwords', SEED_PASSWORDS);

// ── Getters / Setters ─────────────────────────────────────────────────────────
const getUsers    = () => store.get('tms_users', SEED_USERS);
const getProjects = () => store.get('tms_projects', SEED_PROJECTS);
const getTasks    = () => store.get('tms_tasks', SEED_TASKS);
const saveUsers    = v => store.set('tms_users', v);
const saveProjects = v => store.set('tms_projects', v);
const saveTasks    = v => store.set('tms_tasks', v);

let currentUser = null;

// ── API ───────────────────────────────────────────────────────────────────────
export const api = {

  // ── Auth ──────────────────────────────────────────────────────
  login: async (email, password) => {
    await delay(600);
    const users = getUsers();
    const user  = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error('No account found with that email.');
    const passwords = store.get('tms_passwords', {});
    if (password !== (passwords[user.id] || 'password123')) throw new Error('Incorrect password.');
    currentUser = user;
    store.set('tms_current_user', user);
    return { success: true, user };
  },

  register: async ({ name, email, password, role }) => {
    await delay(700);
    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
      throw new Error('An account with this email already exists.');
    const newUser = { id: `u_${Date.now()}`, name: name.trim(), email: email.toLowerCase().trim(), role: role || 'member', avatar: `https://i.pravatar.cc/150?u=${Date.now()}`, joinedAt: new Date().toISOString().split('T')[0] };
    const passwords = store.get('tms_passwords', {});
    passwords[newUser.id] = password;
    store.set('tms_passwords', passwords);
    saveUsers([...users, newUser]);
    currentUser = newUser;
    store.set('tms_current_user', newUser);
    return { success: true, user: newUser };
  },

  logout: async () => { await delay(200); currentUser = null; localStorage.removeItem('tms_current_user'); return { success: true }; },

  getCurrentUser: () => {
    if (currentUser) return currentUser;
    currentUser = store.get('tms_current_user', null);
    return currentUser;
  },

  updateProfile: async (userId, updates) => {
    await delay(500);
    const users = getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) throw new Error('User not found.');
    users[idx] = { ...users[idx], ...updates };
    saveUsers(users);
    if (currentUser?.id === userId) { currentUser = users[idx]; store.set('tms_current_user', currentUser); }
    return users[idx];
  },

  changePassword: async (userId, currentPass, newPass) => {
    await delay(500);
    const passwords = store.get('tms_passwords', {});
    if (currentPass !== (passwords[userId] || 'password123')) throw new Error('Current password is incorrect.');
    passwords[userId] = newPass;
    store.set('tms_passwords', passwords);
    return { success: true };
  },

  // ── Projects ──────────────────────────────────────────────────
  getProjects: async () => { await delay(300); return getProjects(); },

  createProject: async ({ name, description, dueDate, status }) => {
    await delay(500);
    const p = { id: `p_${Date.now()}`, name: name.trim(), description: description.trim(), status: status || 'planning', progress: 0, dueDate, createdAt: new Date().toISOString().split('T')[0] };
    saveProjects([...getProjects(), p]);
    return p;
  },

  updateProject: async (projectId, updates) => {
    await delay(400);
    const projects = getProjects();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx === -1) throw new Error('Project not found.');
    projects[idx] = { ...projects[idx], ...updates };
    saveProjects(projects);
    return projects[idx];
  },

  deleteProject: async (projectId) => {
    await delay(400);
    saveProjects(getProjects().filter(p => p.id !== projectId));
    saveTasks(getTasks().filter(t => t.projectId !== projectId));
    return { success: true };
  },

  // ── Tasks ─────────────────────────────────────────────────────
  getTasks: async (projectId = null) => {
    await delay(300);
    const users    = getUsers();
    const projects = getProjects();
    let tasks      = getTasks();
    if (projectId) tasks = tasks.filter(t => t.projectId === projectId);
    return tasks.map(t => ({ ...t, assignee: users.find(u => u.id === t.assigneeId) || null, project: projects.find(p => p.id === t.projectId) || null }));
  },

  createTask: async ({ projectId, title, description, assigneeId, priority, dueDate }) => {
    await delay(500);
    const t = { id: `t_${Date.now()}`, projectId, title: title.trim(), description: description?.trim() || '', assigneeId, priority: priority || 'medium', dueDate, status: 'todo' };
    saveTasks([...getTasks(), t]);
    // recalculate project progress
    api._recalcProgress(projectId);
    return t;
  },

  updateTaskStatus: async (taskId, status) => {
    await delay(300);
    const tasks = getTasks();
    const idx   = tasks.findIndex(t => t.id === taskId);
    if (idx === -1) throw new Error('Task not found');
    tasks[idx].status = status;
    saveTasks(tasks);
    api._recalcProgress(tasks[idx].projectId);
    return tasks[idx];
  },

  deleteTask: async (taskId) => {
    await delay(300);
    const tasks  = getTasks();
    const task   = tasks.find(t => t.id === taskId);
    saveTasks(tasks.filter(t => t.id !== taskId));
    if (task) api._recalcProgress(task.projectId);
    return { success: true };
  },

  // Auto-recalculate project progress based on done tasks
  _recalcProgress: (projectId) => {
    const tasks    = getTasks().filter(t => t.projectId === projectId);
    const done     = tasks.filter(t => t.status === 'done').length;
    const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
    const projects = getProjects();
    const idx      = projects.findIndex(p => p.id === projectId);
    if (idx > -1) { projects[idx].progress = progress; saveProjects(projects); }
  },

  // ── Users / Team ──────────────────────────────────────────────
  getUsers: async () => { await delay(300); return getUsers(); },

  addUser: async ({ name, email, role }) => {
    await delay(500);
    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
      throw new Error('A user with this email already exists.');
    const newUser = { id: `u_${Date.now()}`, name: name.trim(), email: email.toLowerCase().trim(), role: role || 'member', avatar: `https://i.pravatar.cc/150?u=${Date.now()}`, joinedAt: new Date().toISOString().split('T')[0] };
    const passwords = store.get('tms_passwords', {});
    passwords[newUser.id] = 'password123';
    store.set('tms_passwords', passwords);
    saveUsers([...users, newUser]);
    return newUser;
  },

  removeUser: async (userId) => {
    await delay(400);
    saveUsers(getUsers().filter(u => u.id !== userId));
    return { success: true };
  },
};
