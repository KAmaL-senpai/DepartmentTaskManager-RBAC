import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

const ROLES = ["org_admin", "dept_head", "member"];
const DEPARTMENTS = ["engineering", "design"];
const roleColors = {
  org_admin: "#6366f1",
  dept_head: "#0ea5e9",
  member: "#10b981",
};
const roleLabels = {
  org_admin: "Org Admin",
  dept_head: "Dept Head",
  member: "Member",
};

const UsersPage = () => {
  const { allUsers, isOrgAdmin, currentUser, updateUser } = useAuth();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const visibleUsers = isOrgAdmin
    ? allUsers
    : allUsers.filter((u) => u.department === currentUser.department);

  const handleRoleChange = async (userId, newRole) => {
    if (!isOrgAdmin) return;
    setError(null);
    setSuccess(null);
    try {
      await api.patch(`/users/${userId}/role`, { role: newRole });
      updateUser(userId, { role: newRole });
      setSuccess("Role updated!");
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update role");
    }
  };

  const handleDeptChange = async (userId, newDept) => {
    if (!isOrgAdmin) return;
    setError(null);
    setSuccess(null);
    try {
      await api.patch(`/users/${userId}/department`, { department: newDept });
      updateUser(userId, { department: newDept });
      setSuccess("Department updated!");
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update department");
    }
  };

  return (
    <div>
      <div style={styles.pageHeader}>
        <div>
          <h2 style={styles.pageTitle}>Users</h2>
          <p style={styles.pageSubtitle}>
            {isOrgAdmin
              ? "All departments"
              : `${currentUser.department} department`}
          </p>
        </div>
      </div>

      {error && <div style={styles.errorBanner}>{error}</div>}
      {success && <div style={styles.successBanner}>{success}</div>}

      <div style={styles.tableCard}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Department</th>
              <th style={styles.th}>Role</th>
              {isOrgAdmin && <th style={styles.th}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {visibleUsers.map((user) => (
              <tr key={user.id} style={styles.tableRow}>
                <td style={styles.td}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <div
                      style={{
                        ...styles.avatar,
                        background: roleColors[user.role],
                      }}
                    >
                      {user.name[0]}
                    </div>
                    <span style={{ fontWeight: 600 }}>
                      {user.name}
                      {user.id === currentUser.id && (
                        <span style={styles.youBadge}> you</span>
                      )}
                    </span>
                  </div>
                </td>
                <td style={styles.td}>
                  {isOrgAdmin && user.id !== currentUser.id ? (
                    <select
                      style={styles.select}
                      value={user.department}
                      onChange={(e) =>
                        handleDeptChange(user.id, e.target.value)
                      }
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span style={styles.deptTag}>{user.department}</span>
                  )}
                </td>
                <td style={styles.td}>
                  <span
                    style={{
                      ...styles.roleBadge,
                      background: roleColors[user.role] + "20",
                      color: roleColors[user.role],
                    }}
                  >
                    {roleLabels[user.role]}
                  </span>
                </td>
                {isOrgAdmin && (
                  <td style={styles.td}>
                    {user.id !== currentUser.id ? (
                      <select
                        style={styles.select}
                        value={user.role}
                        onChange={(e) =>
                          handleRoleChange(user.id, e.target.value)
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {roleLabels[r]}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span style={{ color: "#aaa", fontSize: 13 }}>—</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const styles = {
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
  successBanner: {
    background: "#f0fdf4",
    color: "#16a34a",
    border: "1px solid #bbf7d0",
    borderRadius: 8,
    padding: "10px 14px",
    marginBottom: 16,
    fontSize: 14,
  },
  tableCard: {
    background: "white",
    borderRadius: 10,
    boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
    overflow: "hidden",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  tableHeader: { background: "#f9fafb" },
  th: {
    padding: "12px 16px",
    textAlign: "left",
    fontSize: 12,
    fontWeight: 600,
    color: "#666",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  tableRow: { borderTop: "1px solid #f3f4f6" },
  td: { padding: "14px 16px", fontSize: 14 },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: "50%",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 13,
    flexShrink: 0,
  },
  youBadge: { fontSize: 11, color: "#6366f1", fontWeight: 600 },
  deptTag: { textTransform: "capitalize", color: "#555" },
  roleBadge: {
    fontSize: 11,
    fontWeight: 600,
    padding: "3px 10px",
    borderRadius: 20,
  },
  select: {
    padding: "6px 10px",
    border: "1.5px solid #e5e7eb",
    borderRadius: 6,
    fontSize: 13,
    background: "white",
    textTransform: "capitalize",
  },
};

export default UsersPage;
