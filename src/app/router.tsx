import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Header from "../shared/components/Header";
import { useAuthStore } from "./store";
import LoginPage from "../features/auth/pages/LoginPage";
import UsersPage from "../features/users/pages/UsersPage";
import MachinesPage from "../features/machines/pages/MachinesPage";
import UserMachinePage from "../features/userMachine/pages/UserMachinePage";
import AdminAuditPage from "../features/adminAudit/pages/AdminAuditPage";
import SessionsPage from "../features/sessions/pages/SessionsPage";
import ProfilePage from "../features/auth/pages/ProfilePage";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <Header />
      <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6">
        <Outlet />
      </main>
    </div>
  );
};

const PrivateRoute = () => {
  const user = useAuthStore((s) => s.user);
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<MainLayout />}>
          {/* Rutas protegidas */}
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<Navigate to="/users" replace />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/machines" element={<MachinesPage />} />
            <Route path="/user-machine" element={<UserMachinePage />} />
            <Route path="/admin/audit" element={<AdminAuditPage />} />
            <Route path="/sessions" element={<SessionsPage />} />
          </Route>

          {/* cualquier otra ruta */}
          <Route path="*" element={<Navigate to="/users" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
