import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

const statusColors = {
  todo: "#f59e0b",
  in_progress: "#3b82f6",
  completed: "#10b981",
};
const statusLabels = {
  todo: "To Do",
  in_progress: "In Progress",
  completed: "Completed",
};
const statusFlow = {
  todo: "in_progress",
  in_progress: "completed",
  completed: "todo",
};

const DEPARTMENTS = ["engineering", "design"];

const TasksPage = () => {
  const { currentUser, isOrgAdmin, isDeptHead, allUsers } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [taskDept, setTaskDept] = useState(currentUser.department);
  const [formError, setFormError] = useState(null);

  const getMembersForDept = (dept) =>
    allUsers.filter((u) => u.department === dept && u.role === "member");

  const fetchTasks = async () => {
    try {
      setError(null);
      const res = await api.get("/tasks");
      setTasks(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      await api.post("/tasks", {
        title,
        assignedTo: assignedTo ? parseInt(assignedTo) : undefined,
        department: taskDept,
      });
      setTitle("");
      setAssignedTo("");
      setShowForm(false);
      fetchTasks();
    } catch (err) {
      setFormError(err.response?.data?.error || "Failed to create task");
    }
  };

  const handleStatusUpdate = async (task) => {
    try {
      await api.patch(`/tasks/${task.id}/status`, {
        status: statusFlow[task.status],
      });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update status");
    }
  };

  const handleReassign = async (taskId, newUserId) => {
    try {
      await api.patch(`/tasks/${taskId}/assign`, {
        assignedTo: newUserId ? parseInt(newUserId) : null,
      });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to reassign task");
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete task");
    }
  };

  const canUpdateStatus = (task) => {
    if (isOrgAdmin) return true;
    if (isDeptHead) return task.department === currentUser.department;
    return task.assignedTo === currentUser.id;
  };

  const canReassign = (task) => {
    if (isOrgAdmin) return true;
    if (isDeptHead) return task.department === currentUser.department;
    return false;
  };

  if (loading) return <div style={styles.center}>Loading tasks...</div>;

  return (
    <div>
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.pageTitle}>Tasks</h2>
          <p style={styles.pageSubtitle}>
            {isOrgAdmin
              ? "All Departments"
              : `${currentUser.department} Department`}
          </p>
        </div>
        {(isDeptHead || isOrgAdmin) && (
          <button
            style={styles.btnPrimary}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? "Cancel" : "+ New Task"}
          </button>
        )}
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}

      {showForm && (
        <div style={styles.formCard}>
          <h3 style={{ marginBottom: 16, fontSize: 16 }}>Create New Task</h3>
          {formError && <div style={styles.errorBanner}>{formError}</div>}
          <form
            onSubmit={handleCreate}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <input
              style={styles.input}
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            {/* Org Admin picks department */}
            {isOrgAdmin && (
              <select
                style={styles.input}
                value={taskDept}
                onChange={(e) => {
                  setTaskDept(e.target.value);
                  setAssignedTo("");
                }}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            )}
            {/* Assign to member in selected dept */}
            <select
              style={styles.input}
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            >
              <option value="">Assign to... (optional)</option>
              {getMembersForDept(taskDept).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
            <button type="submit" style={styles.btnPrimary}>
              Create Task
            </button>
          </form>
        </div>
      )}

      {tasks.length === 0 ? (
        <div style={styles.emptyState}>No tasks found.</div>
      ) : (
        <div style={styles.taskList}>
          {tasks.map((task) => (
            <div key={task.id} style={styles.taskCard}>
              <div style={{ flex: 1 }}>
                <div style={styles.taskTitle}>{task.title}</div>
                <div style={styles.taskMeta}>
                  <span style={{ textTransform: "capitalize" }}>
                    {task.department}
                  </span>
                  <span>·</span>
                  {/* Reassign dropdown for dept head / org admin */}
                  {canReassign(task) ? (
                    <select
                      style={styles.reassignSelect}
                      value={task.assignedTo || ""}
                      onChange={(e) => handleReassign(task.id, e.target.value)}
                    >
                      <option value="">Unassigned</option>
                      {getMembersForDept(task.department).map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span>
                      Assigned To: {task.assigneeName || "Unassigned"}
                    </span>
                  )}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {canUpdateStatus(task) ? (
                  <button
                    onClick={() => handleStatusUpdate(task)}
                    style={{
                      ...styles.statusBadge,
                      background: statusColors[task.status] + "18",
                      color: statusColors[task.status],
                      border: `1px solid ${statusColors[task.status]}40`,
                    }}
                    title="Click to advance status"
                  >
                    {statusLabels[task.status]} →
                  </button>
                ) : (
                  <span
                    style={{
                      ...styles.statusBadge,
                      background: statusColors[task.status] + "18",
                      color: statusColors[task.status],
                    }}
                  >
                    {statusLabels[task.status]}
                  </span>
                )}
                {isOrgAdmin && (
                  <button
                    onClick={() => handleDelete(task.id)}
                    style={styles.btnDelete}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  center: { padding: 40, textAlign: "center", color: "#666" },
  pageHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  pageTitle: { fontSize: 22, fontWeight: 700 },
  pageSubtitle: {
    color: "#888",
    fontSize: 13,
    marginTop: 2,
    textTransform: "capitalize",
  },
  errorBanner: {
    background: "#fef2f2",
    color: "#dc2626",
    border: "1px solid #fecaca",
    borderRadius: 8,
    padding: "10px 14px",
    marginBottom: 16,
    fontSize: 14,
  },
  formCard: {
    background: "white",
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
  },
  input: {
    padding: "10px 12px",
    border: "1.5px solid #e5e7eb",
    borderRadius: 7,
    fontSize: 14,
    width: "100%",
    outline: "none",
  },
  btnPrimary: {
    background: "#6366f1",
    color: "white",
    border: "none",
    borderRadius: 7,
    padding: "10px 18px",
    fontWeight: 600,
    fontSize: 14,
    cursor: "pointer",
  },
  taskList: { display: "flex", flexDirection: "column", gap: 10 },
  taskCard: {
    background: "white",
    borderRadius: 10,
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    gap: 16,
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
  },
  taskTitle: { fontWeight: 600, fontSize: 15 },
  taskMeta: {
    display: "flex",
    gap: 6,
    color: "#888",
    fontSize: 13,
    marginTop: 4,
    alignItems: "center",
  },
  reassignSelect: {
    padding: "3px 8px",
    border: "1px solid #e5e7eb",
    borderRadius: 5,
    fontSize: 12,
    color: "#555",
    background: "white",
    cursor: "pointer",
  },
  statusBadge: {
    padding: "5px 12px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
    border: "1px solid transparent",
    background: "none",
    cursor: "pointer",
  },
  btnDelete: {
    background: "#fef2f2",
    color: "#dc2626",
    border: "none",
    borderRadius: 6,
    padding: "6px 10px",
    fontWeight: 700,
    fontSize: 13,
    cursor: "pointer",
  },
  emptyState: { textAlign: "center", padding: 40, color: "#aaa" },
};

export default TasksPage;
