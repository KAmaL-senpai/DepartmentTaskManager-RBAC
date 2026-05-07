import { useAuth } from "../context/AuthContext";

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

const LoginPage = () => {
  const { login, allUsers } = useAuth();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f4f6f8",
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: 12,
          padding: 40,
          width: 480,
          boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
        }}
      >
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
          Task Manager
        </h1>
        <p style={{ color: "#666", marginBottom: 28, fontSize: 14 }}>
          Select a user to log in as
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {allUsers.map((user) => (
            <button
              key={user.id}
              onClick={() => login(user.id)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "14px 16px",
                border: "1.5px solid #e5e7eb",
                borderRadius: 8,
                background: "white",
                textAlign: "left",
                transition: "all 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = roleColors[user.role])
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = "#e5e7eb")
              }
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{user.name}</div>
                <div style={{ color: "#888", fontSize: 13, marginTop: 2 }}>
                  {user.department}
                </div>
              </div>
              <span
                style={{
                  background: roleColors[user.role] + "18",
                  color: roleColors[user.role],
                  padding: "4px 10px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {roleLabels[user.role]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
export default LoginPage;
