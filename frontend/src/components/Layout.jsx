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

const Layout = ({ children, activePage, setActivePage }) => {
  const { currentUser, logout, isOrgAdmin, isAtLeastDeptHead } = useAuth();

  const navItems = [
    { key: "tasks", label: "📋 Tasks", show: true },
    { key: "users", label: "👥 Users", show: isAtLeastDeptHead },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.sidebarTop}>
          <div style={styles.appName}>TaskManager</div>

          {/* Current user info */}
          <div style={styles.userCard}>
            <div style={styles.avatar}>{currentUser.name[0]}</div>
            <div>
              <div style={styles.userName}>{currentUser.name}</div>
              <span
                style={{
                  ...styles.roleBadge,
                  background: roleColors[currentUser.role] + "22",
                  color: roleColors[currentUser.role],
                }}
              >
                {roleLabels[currentUser.role]}
              </span>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {navItems
              .filter((i) => i.show)
              .map((item) => (
                <button
                  key={item.key}
                  onClick={() => setActivePage(item.key)}
                  style={{
                    ...styles.navItem,
                    background:
                      activePage === item.key ? "#6366f115" : "transparent",
                    color: activePage === item.key ? "#6366f1" : "#555",
                    fontWeight: activePage === item.key ? 600 : 400,
                  }}
                >
                  {item.label}
                </button>
              ))}
          </nav>
        </div>

        <button onClick={logout} style={styles.logoutBtn}>
          ← Switch User
        </button>
      </div>

      {/* Main content */}
      <main style={styles.main}>{children}</main>
    </div>
  );
};

const styles = {
  sidebar: {
    width: 220,
    background: "white",
    borderRight: "1px solid #e5e7eb",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "24px 16px",
  },
  sidebarTop: { display: "flex", flexDirection: "column", gap: 24 },
  appName: {
    fontWeight: 800,
    fontSize: 18,
    color: "#6366f1",
    letterSpacing: "-0.5px",
  },
  userCard: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px",
    background: "#f9fafb",
    borderRadius: 8,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: "50%",
    background: "#6366f1",
    color: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: 16,
    flexShrink: 0,
  },
  userName: { fontWeight: 600, fontSize: 14 },
  roleBadge: {
    fontSize: 11,
    fontWeight: 600,
    padding: "2px 8px",
    borderRadius: 20,
    display: "inline-block",
    marginTop: 2,
  },
  navItem: {
    textAlign: "left",
    border: "none",
    borderRadius: 7,
    padding: "9px 12px",
    fontSize: 14,
    width: "100%",
    transition: "all 0.1s",
  },
  main: { flex: 1, padding: 32, overflowY: "auto" },
  logoutBtn: {
    border: "none",
    background: "none",
    color: "#999",
    fontSize: 13,
    textAlign: "left",
    padding: "8px 4px",
    cursor: "pointer",
  },
};

export default Layout;