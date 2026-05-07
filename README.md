# ⚡ TaskFlow — Team Task Manager

A full-featured, role-based Team Task Manager built with **React + Vite**, designed for team collaboration with Admin and Member roles. Deployed live on Netlify.

---

## 🚀 Live Demo

> 🔗 [**Live URL**](https://your-app.netlify.app) ← Replace with your Netlify link

**Demo Credentials:**

| Role   | Email              | Password      |
|--------|--------------------|---------------|
| Admin  | admin@test.com     | password123   |
| Member | member1@test.com   | password123   |

---

## 📸 Features

### 🔐 Authentication
- Sign up with name, email, password & role selection (Admin / Member)
- Login with email & password
- Persistent session via localStorage

### 📊 Dashboard
- **Admin:** Overview of all tasks and projects across the team
- **Member:** Personalised view showing only assigned tasks
- Stats cards — Total, Completed, In Progress, To Do

### 📁 Projects (Admin)
- Create new projects with name, description, status & due date
- Delete projects (removes all associated tasks)
- Progress bar auto-updates as tasks are marked done
- **View Details** — see all tasks inside a project, update their status, add/delete tasks

### ✅ Tasks
- Kanban board — To Do / In Progress / Done columns
- **Every user** can update task status via dropdown
- **My Tasks** filter to show only your assigned tasks
- Admin can add new tasks (linked to project, assignee, priority, due date)
- Admin can delete tasks

### 👥 Team Members (Admin only)
- View all team members with roles and avatars
- Add new members (default password: `password123`)
- Remove members from the workspace

### 👤 Profile
- Edit display name
- Change password
- View account info (role, email, joined date)

---

## 🛠 Tech Stack

| Layer      | Technology                     |
|------------|--------------------------------|
| Frontend   | React 18, React Router v6      |
| Build Tool | Vite 8                         |
| Styling    | Vanilla CSS (custom design system, dark mode, glassmorphism) |
| Icons      | Lucide React                   |
| Storage    | localStorage (mock database)   |
| Deployment | Netlify                        |

---

## 📂 Folder Structure

```
taskmanagementsystem/
├── public/
│   └── _redirects          # Netlify SPA routing
├── src/
│   ├── components/
│   │   └── Layout.jsx      # Sidebar + Topbar wrapper
│   ├── data/
│   │   └── dummy.js        # Mock API + localStorage persistence
│   ├── pages/
│   │   ├── Auth.jsx        # Login & Signup
│   │   ├── Dashboard.jsx   # Stats overview
│   │   ├── Projects.jsx    # Project management
│   │   ├── Tasks.jsx       # Kanban task board
│   │   ├── Team.jsx        # Team management
│   │   └── Profile.jsx     # User profile & settings
│   ├── App.jsx             # Routes + Auth context
│   ├── main.jsx            # Entry point
│   └── index.css           # Global design system
├── netlify.toml            # Netlify build config
└── README.md
```

---

## ⚙️ Local Setup

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/taskmanagementsystem.git
cd taskmanagementsystem

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev

# 4. Open in browser
# http://localhost:5173
```

---

## 🌐 Deploy to Netlify

1. Push this repo to GitHub
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from GitHub**
3. Set build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Click **Deploy** — done! ✅

The `netlify.toml` and `public/_redirects` files handle SPA routing automatically.

---

## 📋 Assignment Requirements Checklist

| Requirement | Status |
|---|---|
| Authentication (Signup / Login) | ✅ |
| Role-based access (Admin / Member) | ✅ |
| Project & team management | ✅ |
| Task creation, assignment & status tracking | ✅ |
| Dashboard with task stats | ✅ |
| Proper validations | ✅ |
| Deployment (Netlify) | ✅ |

---

## 👨‍💻 Author

Built as a Full-Stack Assignment — Team Task Manager.
