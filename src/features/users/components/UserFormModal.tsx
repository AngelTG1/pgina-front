import type { CreateUserPayload } from "../types/users.types";
import type { User } from "../../auth/types/user.types";

type Props = {
  mode: "create" | "edit";
  data: CreateUserPayload;
  onChange: (data: CreateUserPayload) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export function UserFormModal({ mode, data, onChange, onClose, onSubmit }: Props) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-blue-600">
              {mode === "create" ? "Nuevo" : "Editar"}
            </p>
            <h3 className="text-lg font-bold text-slate-900">Usuario</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>

        <div className="px-5 py-6 space-y-3 text-sm">
          <label className="block">
            <span className="text-slate-700">Username *</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.username}
              onChange={(e) => onChange({ ...data, username: e.target.value })}
              required
            />
          </label>

          <label className="block">
            <span className="text-slate-700">Correo</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.email ?? ""}
              onChange={(e) => onChange({ ...data, email: e.target.value })}
            />
          </label>

          <label className="block">
            <span className="text-slate-700">Nombre</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.fullName ?? ""}
              onChange={(e) => onChange({ ...data, fullName: e.target.value })}
            />
          </label>

          <label className="block">
            <span className="text-slate-700">Teléfono</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.phone ?? ""}
              onChange={(e) => onChange({ ...data, phone: e.target.value })}
            />
          </label>

          <label className="block">
            <span className="text-slate-700">Rol</span>
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.role}
              onChange={(e) => onChange({ ...data, role: e.target.value as User["role"] })}
            >
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
              <option value="student">Student</option>
              <option value="other">Other</option>
            </select>
          </label>

          {mode === "create" && (
            <label className="block">
              <span className="text-slate-700">Password *</span>
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                type="password"
                value={data.password}
                onChange={(e) => onChange({ ...data, password: e.target.value })}
                required
              />
            </label>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            onClick={onSubmit}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700"
          >
            {mode === "create" ? "Crear usuario" : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
