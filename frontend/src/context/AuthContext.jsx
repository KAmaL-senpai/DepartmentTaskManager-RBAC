import { createContext, useContext, useState } from "react";

const USERS = [
  { id: 1, name: "Alice", role: "org_admin", department: "engineering" },
  { id: 2, name: "Bob", role: "dept_head", department: "engineering" },
  { id: 3, name: "Charlie", role: "member", department: "engineering" },
  { id: 4, name: "Diana", role: "dept_head", department: "design" },
  { id: 5, name: "Eve", role: "member", department: "design" },
  { id: 6, name: "Frank", role: "member", department: "engineering" },
];

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);

  const login = (userId) => {
    const user = USERS.find((u) => u.id === parseInt(userId));
    if (user) {
      localStorage.setItem("userId", user.id);
      setCurrentUser({ ...user });
    }
  };

  const logout = () => {
    localStorage.removeItem("userId");
    setCurrentUser(null);
  };

  const updateUser = (userId, changes) => {
    const idx = USERS.findIndex((u) => u.id === userId);
    if (idx !== -1) Object.assign(USERS[idx], changes);
    if (currentUser?.id === userId) {
      setCurrentUser((prev) => ({ ...prev, ...changes }));
    }
  };

  const isOrgAdmin = currentUser?.role === "org_admin";
  const isDeptHead = currentUser?.role === "dept_head";
  const isMember = currentUser?.role === "member";
  const isAtLeastDeptHead = isOrgAdmin || isDeptHead;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        logout,
        updateUser,
        isOrgAdmin,
        isDeptHead,
        isMember,
        isAtLeastDeptHead,
        allUsers: USERS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
