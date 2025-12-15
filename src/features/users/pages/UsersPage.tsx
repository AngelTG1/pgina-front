import { useEffect, useState } from "react";
import { useAuthStore } from "../../../app/store";
import {
  disableUser,
  getUser,
  getUsers,
  importUsersCsv,
  updateUser,
  createUser,
} from "../services/users.service";
import type { User } from "../../auth/types/user.types";
import type { UserRole } from "../../auth/types/user.types";
import type { UserListMeta } from "../types/users.types";
import type { CreateUserPayload } from "../types/users.types";
import { setup2fa, verify2fa } from "../services/users.service";
import { UserFormModal } from "../components/UserFormModal";
import { Setup2FA } from "../components/Setup2FA";
import { useToastStore } from "../../../shared/stores/toast.store";
import { ExportCsvButton } from "../components/ExportCsvButton";

export default function UsersPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<UserListMeta | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<UserRole | "">("");
  const [isActive, setIsActive] = useState<"" | "true" | "false">("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [formData, setFormData] = useState<CreateUserPayload>({
    username: "",
    email: "",
    fullName: "",
    phone: "",
    role: "other",
    password: "",
  });
  const [show2fa, setShow2fa] = useState(false);
  const [totpSetup, setTotpSetup] = useState<{ otpauthUrl: string; base32: string } | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [totpMessage, setTotpMessage] = useState<string | null>(null);
  const [totpError, setTotpError] = useState<string | null>(null);
  const [totpLoading, setTotpLoading] = useState(false);
  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    if (!isAdmin) return;
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getUsers({
          page,
          limit: pageSize,
          search: search.trim() || undefined,
          role: role || undefined,
          isActive:
            isActive === ""
              ? undefined
              : isActive === "true"
                ? true
                : false,
        });
        setUsers(res.data);
        setMeta(res.meta);
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "No se pudieron cargar los usuarios";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [isAdmin, page, pageSize, search, role, isActive, reloadKey]);

  useEffect(() => {
    if (selectedId == null) {
      setSelectedUser(null);
      return;
    }
    const loadUser = async () => {
      setDetailLoading(true);
      try {
        const detail = await getUser(selectedId);
        setSelectedUser(detail);
      } catch {
        setSelectedUser(null);
      } finally {
        setDetailLoading(false);
      }
    };
    loadUser();
  }, [selectedId]);

  if (!isAdmin) {
    return (
      <div className="px-4 py-10 text-center text-slate-600">
        No tienes permisos para ver usuarios.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/20 bg-white/60 shadow-lg backdrop-blur-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">
              Administración
            </p>
            <h1 className="text-2xl font-bold text-slate-900">Usuarios</h1>
            <p className="text-sm text-slate-500">Lista y gestión de cuentas.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setFormMode("create");
                setFormData({
                  username: "",
                  email: "",
                  fullName: "",
                  phone: "",
                  role: "other",
                  password: "",
                });
                setShowForm(true);
              }}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700"
            >
              Nuevo usuario
            </button>
            <ImportCsv onImported={setImportMessage} onErrors={setImportErrors} />
            <ExportCsvButton users={users} />
          </div>
        </div>

        <div className="px-5 py-4 space-y-3 bg-slate-50/60">
          <Filters
            search={search}
            role={role}
            isActive={isActive}
            onSearchChange={(v) => {
              setPage(1);
              setSearch(v);
            }}
            onRoleChange={(v) => {
              setPage(1);
              setRole(v);
            }}
            onActiveChange={(v) => {
              setPage(1);
              setIsActive(v);
            }}
          />
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <label className="flex items-center gap-2">
              Tamaño de página
              <select
                className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
                value={pageSize}
                onChange={(e) => {
                  setPage(1);
                  setPageSize(Number(e.target.value));
                }}
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            {importMessage && (
              <span className="rounded-xl border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                {importMessage}
              </span>
            )}
            {importErrors.length > 0 && (
              <span className="rounded-xl border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                {importErrors.length} error(es) en importación
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/30 bg-white/70 shadow-xl backdrop-blur">
        {loading ? (
          <div className="grid gap-3 p-5">
            <div className="h-4 w-32 animate-pulse rounded bg-slate-200/80" />
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200/80" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200/80" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200/80" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200/80" />
          </div>
        ) : error ? (
          <div className="px-5 py-4 text-sm text-red-700 bg-red-50 border-b border-red-100">
            {error}
          </div>
        ) : users.length === 0 ? (
          <div className="px-5 py-6 text-center text-slate-500">No hay usuarios.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/70">
              <thead className="bg-slate-50/80">
                <tr>
                  <Th>ID</Th>
                  <Th>Usuario</Th>
                  <Th>Correo</Th>
                  <Th>Rol</Th>
                  <Th>Activo</Th>
                  <Th>2FA</Th>
                  <Th>Último login</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white/80">
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-blue-50/60 transition cursor-pointer"
                    onClick={() => setSelectedId(u.id ?? null)}
                  >
                    <Td>{u.id}</Td>
                    <Td className="font-semibold text-slate-900">{u.username}</Td>
                    <Td className="text-slate-600">{u.email ?? "-"}</Td>
                    <Td>
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold capitalize text-slate-700">
                        {u.role}
                      </span>
                    </Td>
                    <Td>
                      <Badge positive={u.isActive === true}>{u.isActive ? "Activo" : "Inactivo"}</Badge>
                    </Td>
                    <Td>
                      <Badge positive={u.twoFactorEnabled}>
                        {u.twoFactorEnabled ? "Sí" : "No"}
                      </Badge>
                    </Td>
                    <Td className="text-slate-600">{u.lastLogin ?? "-"}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && meta && (
          <Pagination
            page={meta.page}
            limit={meta.limit}
            total={meta.total}
            onPageChange={setPage}
          />
        )}
      </div>

      <UserDetail
        user={selectedUser}
        loading={detailLoading}
        onClose={() => setSelectedId(null)}
        onToggleActive={async () => {
          if (!selectedUser?.id) return;
          try {
            if (selectedUser.isActive) {
              await disableUser(selectedUser.id);
              setSelectedUser({ ...selectedUser, isActive: false });
              setUsers((prev) =>
                prev.map((u) => (u.id === selectedUser.id ? { ...u, isActive: false } : u))
              );
              showToast("Usuario desactivado", "success");
            } else {
              const updated = await updateUser(selectedUser.id, { isActive: true });
              setSelectedUser(updated);
              setUsers((prev) =>
                prev.map((u) => (u.id === selectedUser.id ? { ...u, ...updated } : u))
              );
              showToast("Usuario activado", "success");
            }
            setReloadKey((k) => k + 1);
          } catch (err: any) {
            const msg =
              err?.response?.data?.message ||
              err?.message ||
              "No se pudo actualizar el estado";
            setError(msg);
          }
        }}
        onEdit={() => {
          if (!selectedUser) return;
          setFormMode("edit");
          setFormData({
            username: selectedUser.username,
            email: selectedUser.email ?? "",
            fullName: selectedUser.fullName ?? "",
            phone: selectedUser.phone ?? "",
            role: selectedUser.role,
            password: "",
          });
          setShowForm(true);
        }}
        onSetup2fa={() => setShow2fa(true)}
      />

      {showForm && (
        <UserFormModal
          mode={formMode}
          data={formData}
          onChange={setFormData}
          onClose={() => setShowForm(false)}
          onSubmit={async () => {
            try {
              if (!formData.username.trim()) {
                setError("El username es obligatorio");
                return;
              }
              if (formMode === "create") {
                if (!formData.password.trim()) {
                  setError("La contraseña es obligatoria");
                  return;
                }
                const created = await createUser(formData);
                if (page === 1) {
                  setUsers((prev) => [created, ...prev]);
                } else {
                  setPage(1);
                }
                setMeta((m) => (m ? { ...m, total: (m.total ?? 0) + 1 } : m));
                showToast("Usuario creado", "success");
              } else if (selectedUser?.id) {
                const { password, ...rest } = formData;
                const updated = await updateUser(selectedUser.id, rest);
                setUsers((prev) => prev.map((u) => (u.id === selectedUser.id ? { ...u, ...updated } : u)));
                setSelectedUser((u) => (u ? { ...u, ...updated } : u));
                showToast("Usuario actualizado", "success");
              }
              setShowForm(false);
              setImportMessage(null);
              setImportErrors([]);
              setReloadKey((k) => k + 1);
              if (formMode === "create") {
                showToast("Usuario creado", "success");
              }
            } catch (err: any) {
              setError(
                err?.response?.data?.message ||
                  err?.message ||
                  "No se pudo guardar el usuario"
              );
            }
          }}
        />
      )}

      {show2fa && (
        <Setup2FA
          onClose={() => {
            setShow2fa(false);
            setTotpMessage(null);
            setTotpError(null);
            setTotpCode("");
            setTotpSetup(null);
          }}
          onSetup={async () => {
            setTotpLoading(true);
            setTotpError(null);
            try {
              const res = await setup2fa();
              setTotpSetup(res);
            } catch (err: any) {
              setTotpError(
                err?.response?.data?.message || err?.message || "No se pudo iniciar 2FA"
              );
            } finally {
              setTotpLoading(false);
            }
          }}
          onVerify={async () => {
            setTotpLoading(true);
            setTotpError(null);
            setTotpMessage(null);
            try {
              await verify2fa(totpCode);
              setTotpMessage("2FA verificado y habilitado");
            } catch (err: any) {
              setTotpError(
                err?.response?.data?.message || err?.message || "Código inválido"
              );
            } finally {
              setTotpLoading(false);
            }
          }}
          setup={totpSetup}
          code={totpCode}
          onCodeChange={setTotpCode}
          loading={totpLoading}
          message={totpMessage}
          error={totpError}
        />
      )}

    </div>
  );
}

type CellProps = {
  children: React.ReactNode;
  className?: string;
};

function Th({ children }: CellProps) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </th>
  );
}

function Td({ children, className }: CellProps) {
  return <td className={`px-4 py-3 text-sm text-slate-700 ${className ?? ""}`}>{children}</td>;
}

function Badge({ children, positive }: { children: React.ReactNode; positive: boolean | undefined }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${
        positive
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-slate-200 bg-slate-100 text-slate-700"
      }`}
    >
      {children}
    </span>
  );
}

type FiltersProps = {
  search: string;
  role: UserRole | "";
  isActive: "" | "true" | "false";
  onSearchChange: (v: string) => void;
  onRoleChange: (v: UserRole | "") => void;
  onActiveChange: (v: "" | "true" | "false") => void;
};

function Filters({ search, role, isActive, onSearchChange, onRoleChange, onActiveChange }: FiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => {
          onSearchChange("");
          onRoleChange("");
          onActiveChange("");
        }}
        className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
      >
        Limpiar
      </button>
      <input
        className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        placeholder="Buscar usuario, correo o nombre"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={role}
        onChange={(e) => onRoleChange(e.target.value as UserRole | "")}
      >
        <option value="">Rol: Todos</option>
        <option value="admin">Admin</option>
        <option value="staff">Staff</option>
        <option value="student">Student</option>
        <option value="other">Other</option>
      </select>
      <select
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={isActive}
        onChange={(e) => onActiveChange(e.target.value as "" | "true" | "false")}
      >
        <option value="">Estado: Todos</option>
        <option value="true">Activo</option>
        <option value="false">Inactivo</option>
      </select>
    </div>
  );
}

type PaginationProps = {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
};

function Pagination({ page, limit, total, onPageChange }: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
      <span>
        Página {page} de {totalPages} ({total} usuarios)
      </span>
      <div className="flex gap-2">
        <button
          className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-50"
          onClick={() => onPageChange(page - 1)}
          disabled={!canPrev}
        >
          Anterior
        </button>
        <button
          className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-50"
          onClick={() => onPageChange(page + 1)}
          disabled={!canNext}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}

type ImportCsvProps = {
  onImported: (msg: string | null) => void;
  onErrors: (errors: string[]) => void;
};

function ImportCsv({ onImported, onErrors }: ImportCsvProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const showToast = useToastStore((s) => s.show);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    onImported(null);
    onErrors([]);
    try {
      const res = await importUsersCsv(file);
      const errors = res.errors?.map((e: any) => `Fila ${e.row}: ${e.messages.join(", ")}`) ?? [];
      onErrors(errors);
      onImported(`Importación completada. Creados: ${res.created}. Errores: ${errors.length}`);
      showToast("Importación completada", errors.length ? "info" : "success");
    } catch (err: any) {
      onErrors([err?.response?.data?.message || err?.message || "Error al importar CSV"]);
      showToast("Error al importar CSV", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        type="file"
        accept=".csv,text/csv"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="text-sm text-slate-600"
      />
      <button
        onClick={handleUpload}
        disabled={!file || uploading}
        className="rounded-lg bg-blue-600 px-3 py-1.5 text-white text-sm font-semibold shadow hover:bg-blue-700 disabled:opacity-60"
      >
        {uploading ? "Importando..." : "Importar CSV"}
      </button>
    </div>
  );
}

type UserDetailProps = {
  user: User | null;
  loading: boolean;
  onClose: () => void;
  onToggleActive: () => void | Promise<void>;
  onEdit: () => void;
  onSetup2fa: () => void;
};

function UserDetail({ user, loading, onClose, onToggleActive, onEdit, onSetup2fa }: UserDetailProps) {
  if (!user) return null;
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-blue-600">Detalle</p>
            <h3 className="text-lg font-bold text-slate-900">Usuario #{user.id}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>

        {loading ? (
          <div className="px-5 py-6 text-slate-500">Cargando...</div>
        ) : (
          <div className="px-5 py-6 space-y-2 text-sm">
            <DetailRow label="Username" value={user.username} />
            <DetailRow label="Correo" value={user.email ?? "-"} />
            <DetailRow label="Nombre" value={user.fullName ?? "-"} />
            <DetailRow label="Rol" value={user.role} />
            <DetailRow label="Activo" value={user.isActive ? "Sí" : "No"} />
            <DetailRow label="2FA" value={user.twoFactorEnabled ? "Sí" : "No"} />
            <DetailRow label="Último login" value={user.lastLogin ?? "-"} />
            <DetailRow label="Creado" value={user.createdAt ?? "-"} />
          </div>
        )}

        <div className="flex justify-between items-center gap-2 border-t border-slate-200 px-5 py-3">
          <div className="flex gap-2">
            <button
              onClick={onToggleActive}
              className={`rounded-xl px-4 py-2 text-sm font-semibold text-white ${
                user.isActive ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {user.isActive ? "Desactivar" : "Activar"}
            </button>
            <button
              onClick={onEdit}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              Editar
            </button>
            <button
              onClick={onSetup2fa}
              className="rounded-xl border border-blue-200 px-4 py-2 text-sm text-blue-700 hover:bg-blue-50"
            >
              Configurar 2FA
            </button>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-900">{value}</span>
    </div>
  );
}
