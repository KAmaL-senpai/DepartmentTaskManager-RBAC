import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import TasksPage from "./pages/TasksPage";
import Layout from "./components/Layout";
import UsersPage from "./pages/UsersPage";

const AppContent = () => {
  const { currentUser } = useAuth();
  const [activePage, setActivePage] = useState("tasks");

  if (!currentUser) return <LoginPage />;

  return (
    <Layout activePage={activePage} setActivePage={setActivePage}>
      {activePage === "tasks" && <TasksPage />}
      {activePage === "users" && <UsersPage />}
    </Layout>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
