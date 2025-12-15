import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../app/store";

const navLinks = [
  { to: "/profile", label: "Perfil" },
  { to: "/users", label: "Usuarios", admin: true },
  { to: "/machines", label: "Máquinas", admin: true },
  { to: "/user-machine", label: "Asignaciones", admin: true },
  { to: "/admin/audit", label: "Auditoría", admin: true },
  { to: "/sessions", label: "Sesiones", admin: true },
];

export default function Header() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const location = useLocation();
  const navigate = useNavigate();

  const isLogin = location.pathname === "/login";
  const isAdmin = user?.role === "admin";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-base font-bold text-slate-900">
            Panel
          </Link>
          {!isLogin && (
            <nav className="hidden items-center gap-2 text-sm text-slate-700 sm:flex">
              {navLinks
                .filter((l) => !l.admin || isAdmin)
                .map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`rounded-lg px-3 py-1 transition ${
                      location.pathname === l.to
                        ? "bg-blue-50 text-blue-700"
                        : "hover:bg-slate-100"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <>
              <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                {user.username} · {user.role}
              </div>
              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white shadow hover:bg-red-700"
              >
                Cerrar sesión
              </button>
            </>
          )}
          {!user && !isLogin && (
            <Link
              to="/login"
              className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-semibold text-white shadow hover:bg-blue-700"
            >
              Iniciar sesión
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
