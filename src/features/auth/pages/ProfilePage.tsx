import { useAuthStore } from "../../../app/store";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          No hay usuario en sesión.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-white/20 bg-white/70 shadow-lg backdrop-blur-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">
              Perfil
            </p>
            <h2 className="text-2xl font-bold text-slate-900">Resumen de cuenta</h2>
            <p className="text-sm text-slate-500">Información de tu sesión actual.</p>
          </div>
          <div className="rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700">
            {user.username} · {user.role}
          </div>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <ProfileField label="ID" value={user.id} />
          <ProfileField label="Username" value={user.username} />
          <ProfileField label="Rol" value={user.role} />
          <ProfileField label="Activo" value={user.isActive ? "Sí" : "No"} />
          <ProfileField label="2FA habilitado" value={user.twoFactorEnabled ? "Sí" : "No"} />
          {user.fullName && <ProfileField label="Nombre completo" value={user.fullName} />}
          {user.email && <ProfileField label="Correo" value={user.email} />}
          {user.phone && <ProfileField label="Teléfono" value={user.phone} />}
          {user.lastLogin && <ProfileField label="Último login" value={user.lastLogin} />}
          {user.createdAt && <ProfileField label="Creado" value={user.createdAt} />}
        </div>
      </div>
    </section>
  );
}

type ProfileFieldProps = {
  label: string;
  value: string | number;
};

function ProfileField({ label, value }: ProfileFieldProps) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 shadow-sm">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <span className="mt-1 text-sm font-medium text-slate-900 break-all">
        {value}
      </span>
    </div>
  );
}
