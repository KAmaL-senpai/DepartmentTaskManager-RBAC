# Department Task Manager with RBAC

A full-stack Task Management application with Role-Based Access Control (RBAC), built using React and Node.js/Express.  
The application allows different users to manage and access tasks based on their role and department permissions.

---

## 🚀 Tech Stack

### Frontend
- React
- Vite
- Axios

### Backend
- Node.js
- Express.js
- CORS

### Data Storage
- In-memory seed data (no database used)

---

# ✨ Features

## Authentication
- Mock user switcher (no real authentication)
- Current user stored in context
- Automatic API header injection using `X-User-Id`

---

## RBAC (Role-Based Access Control)

### Org Admin
- View all tasks across departments
- Delete any task
- Manage users
- Change roles and departments
- Create tasks for any department
- Reassign tasks

### Dept Head
- View only tasks within their department
- Create tasks
- Assign/reassign tasks to members in their department
- Update task statuses
- View department users

### Member
- View only assigned tasks
- Update their own task status

---

# 📂 Project Structure

```bash
DepartmentTaskManager/
│
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── seed.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── rbac.js
│   │   ├── routes/
│   │   │   ├── tasks.js
│   │   │   └── users.js
│   │   └── index.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   │   └── Layout.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── TasksPage.jsx
│   │   │   └── UsersPage.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

# ⚙️ Setup Instructions

## 1. Clone Repository

```bash
git clone <your-repo-link>
cd DepartmentTaskManager
```

---

# 🔧 Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs on:

```bash
http://localhost:3001
```

---

# 💻 Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```bash
http://localhost:5173
```

---

# 🌐 API Endpoints

## Tasks

| Method | Endpoint | Access |
|---|---|---|
| GET | `/tasks` | All users (filtered by role) |
| POST | `/tasks` | Dept Head, Org Admin |
| PATCH | `/tasks/:id/status` | Assigned member or higher |
| PATCH | `/tasks/:id/assign` | Dept Head, Org Admin |
| DELETE | `/tasks/:id` | Org Admin only |

---

## Users

| Method | Endpoint | Access |
|---|---|---|
| GET | `/users` | Dept Head, Org Admin |
| PATCH | `/users/:id/role` | Org Admin only |
| PATCH | `/users/:id/department` | Org Admin only |

---

# 👥 Seed Users

| ID | Name | Role | Department |
|---|---|---|---|
| 1 | Alice | org_admin | engineering |
| 2 | Bob | dept_head | engineering |
| 3 | Charlie | member | engineering |
| 4 | Diana | dept_head | design |
| 5 | Eve | member | design |
| 6 | Frank | member | engineering |

---

# 🔐 Authorization Rules

## Task Visibility
- Org Admin → All tasks
- Dept Head → Tasks from their department
- Member → Only assigned tasks

## Task Actions

| Action | Org Admin | Dept Head | Member |
|---|---|---|---|
| View All Tasks | ✅ | ❌ | ❌ |
| Create Task | ✅ | ✅ | ❌ |
| Assign/Reassign Task | ✅ | ✅ | ❌ |
| Update Status | ✅ | ✅ | ✅ (own only) |
| Delete Task | ✅ | ❌ | ❌ |

---

# ❌ Error Handling

The backend returns proper authorization errors:

```json
{
  "error": "Forbidden"
}
```

Frontend displays readable error banners instead of crashing.

---

# 🎨 UI Features

- Role-based sidebar navigation
- Conditional rendering for buttons/actions
- User switcher login
- Task status progression
- Task reassignment
- Department-based filtering
- Responsive clean layout

---

# 🧠 Assumptions Made

- No database was required, so in-memory storage was used.
- Authentication is mocked using a user switcher.
- Departments are limited to:
  - engineering
  - design

---

# ⚠️ Known Limitations

- Data resets when backend restarts.
- No persistent authentication/session storage.
- No real database integration.
- No pagination/search functionality.

---

# ✅ Evaluation Goals Covered

- RBAC logic
- Backend authorization with proper 403 responses
- Clean frontend/backend separation
- Edge case handling
- Error handling
- Functional UI

---

