import { useEffect, useState } from "react";
import { useAuthStore } from "../../../app/store";
import { createMachine, deleteMachine, getMachines, updateMachine } from "../services/machines.service";
import type { Machine, MachinesListMeta } from "../types/machines.types";
import { getUsers } from "../../users/services/users.service";
import type { User } from "../../auth/types/user.types";
import { createUserMachine } from "../../userMachine/services/userMachine.service";
import { useToastStore } from "../../../shared/stores/toast.store";
import { ExportMachinesButton } from "../components/ExportMachinesButton";

export default function MachinesPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const [machines, setMachines] = useState<Machine[]>([]);
  const [meta, setMeta] = useState<MachinesListMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isActive, setIsActive] = useState<"" | "true" | "false">("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [editingMachine, setEditingMachine] = useState<Machine | null>(null);
  const [formData, setFormData] = useState<Omit<Machine, "id" | "createdAt">>({
    hostname: "",
    fqdn: "",
    ipAddr: "",
    location: "",
    isActive: true,
  });

  const [users, setUsers] = useState<User[]>([]);
  const [assignUserId, setAssignUserId] = useState<number | "">("");
  const [assignMachineId, setAssignMachineId] = useState<number | "">("");
  const [assignMsg, setAssignMsg] = useState<string | null>(null);
  const [assignError, setAssignError] = useState<string | null>(null);
  const [assignLoading, setAssignLoading] = useState(false);
  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    if (!isAdmin) return;
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getMachines({
          page,
          limit: pageSize,
          search: search.trim() || undefined,
          isActive:
            isActive === ""
              ? undefined
              : isActive === "true"
                ? true
                : false,
        });
        setMachines(res.data);
        setMeta(res.meta);
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "No se pudieron cargar las máquinas";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [isAdmin, page, pageSize, search, isActive, reloadKey]);

  useEffect(() => {
    if (!isAdmin) return;
    const loadUsers = async () => {
      try {
        const res = await getUsers({ limit: 100 });
        setUsers(res.data);
      } catch {
        setUsers([]);
      }
    };
    loadUsers();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="px-4 py-10 text-center text-slate-600">
        No tienes permisos para ver máquinas.
      </div>
    );
  }

  return (
    <div className="px-4 py-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-600">
            Administración
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Máquinas</h1>
          <p className="text-sm text-slate-500">Lista de máquinas y asignación a usuarios.</p>
        </div>
        <button
          onClick={() => {
            setEditingMachine(null);
            setFormData({
              hostname: "",
              fqdn: "",
              ipAddr: "",
              location: "",
              isActive: true,
            });
            setShowForm(true);
          }}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700"
        >
          Nueva máquina
        </button>
      </div>

      <div className="mx-auto mt-4 max-w-6xl space-y-3">
        <MachineFilters
          search={search}
          isActive={isActive}
          onSearchChange={(v) => {
            setPage(1);
            setSearch(v);
          }}
          onActiveChange={(v) => {
            setPage(1);
            setIsActive(v);
          }}
        />
        <div className="flex items-center gap-3 text-sm text-slate-600">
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
          <ExportMachinesButton machines={machines} />
        </div>
        <AssignForm
          users={users}
          machines={machines}
          userId={assignUserId}
          machineId={assignMachineId}
          onUserChange={setAssignUserId}
          onMachineChange={setAssignMachineId}
          loading={assignLoading}
          message={assignMsg}
          error={assignError}
          onSubmit={async () => {
            if (!assignUserId || !assignMachineId) return;
            setAssignLoading(true);
            setAssignMsg(null);
            setAssignError(null);
            try {
              await createUserMachine({
                userId: assignUserId as number,
                machineId: assignMachineId as number,
              });
              setAssignMsg("Asignación creada correctamente");
              showToast("Asignación creada", "success");
            } catch (err: any) {
              setAssignError(
                err?.response?.data?.message || err?.message || "No se pudo asignar"
              );
              showToast("Error al asignar", "error");
            } finally {
              setAssignLoading(false);
            }
          }}
        />
      </div>

      <div className="mx-auto mt-4 max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading && (
          <div className="px-4 py-6 text-center text-slate-500">Cargando máquinas...</div>
        )}

        {error && (
          <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border-b border-red-100">
            {error}
          </div>
        )}

        {!loading && machines.length === 0 && !error && (
          <div className="px-4 py-6 text-center text-slate-500">No hay máquinas.</div>
        )}

        {!loading && machines.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <Th>ID</Th>
                  <Th>Hostname</Th>
                  <Th>FQDN</Th>
                  <Th>IP</Th>
                  <Th>Ubicación</Th>
                  <Th>Activo</Th>
                  <Th>Creado</Th>
                  <Th>Acciones</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {machines.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 transition">
                    <Td>{m.id}</Td>
                    <Td className="font-semibold text-slate-900">{m.hostname}</Td>
                    <Td>{m.fqdn ?? "-"}</Td>
                    <Td>{m.ipAddr ?? "-"}</Td>
                    <Td>{m.location ?? "-"}</Td>
                    <Td>{m.isActive ? "Sí" : "No"}</Td>
                    <Td>{m.createdAt ?? "-"}</Td>
                    <Td className="space-x-2">
                      <button
                        className={`rounded-lg px-3 py-1 text-sm font-semibold text-white ${
                          m.isActive ? "bg-red-600" : "bg-green-600"
                        }`}
                        onClick={async () => {
                          if (!m.id) return;
                          try {
                            const updated = await updateMachine(m.id, { isActive: !m.isActive });
                            setMachines((prev) =>
                              prev.map((x) => (x.id === m.id ? updated : x))
                            );
                            showToast(
                              m.isActive ? "Máquina desactivada" : "Máquina activada",
                              "success"
                            );
                          } catch (err: any) {
                            setError(
                              err?.response?.data?.message ||
                                err?.message ||
                                "No se pudo actualizar la máquina"
                            );
                          }
                        }}
                      >
                        {m.isActive ? "Desactivar" : "Activar"}
                      </button>
                      <button
                        className="rounded-lg border border-slate-200 px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        onClick={() => {
                          setEditingMachine(m);
                          setFormData({
                            hostname: m.hostname,
                            fqdn: m.fqdn ?? "",
                            ipAddr: m.ipAddr ?? "",
                            location: m.location ?? "",
                            isActive: !!m.isActive,
                          });
                          setShowForm(true);
                        }}
                      >
                        Editar
                      </button>
                      <button
                        className="rounded-lg border border-red-200 px-3 py-1 text-sm font-semibold text-red-700 hover:bg-red-50"
                        onClick={async () => {
                          if (!m.id) return;
                          if (!window.confirm("¿Eliminar esta máquina?")) return;
                          try {
                            await deleteMachine(m.id);
                            setReloadKey((k) => k + 1);
                            showToast("Máquina eliminada", "success");
                          } catch (err: any) {
                            setError(
                              err?.response?.data?.message ||
                                err?.message ||
                                "No se pudo eliminar la máquina"
                            );
                          }
                        }}
                      >
                        Eliminar
                      </button>
                    </Td>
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

      {showForm && (
        <MachineForm
          data={formData}
          onChange={setFormData}
          onClose={() => setShowForm(false)}
          onSubmit={async () => {
            try {
              if (editingMachine?.id) {
                await updateMachine(editingMachine.id, formData);
                showToast("Máquina actualizada", "success");
              } else {
                await createMachine(formData);
                showToast("Máquina creada", "success");
              }
              setShowForm(false);
              setReloadKey((k) => k + 1);
            } catch (err: any) {
              setError(
                err?.response?.data?.message ||
                  err?.message ||
                  "No se pudo guardar la máquina"
              );
            }
          }}
          editing={!!editingMachine}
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

type MachineFormProps = {
  data: Omit<Machine, "id" | "createdAt">;
  onChange: (data: Omit<Machine, "id" | "createdAt">) => void;
  onClose: () => void;
  onSubmit: () => void;
  editing: boolean;
};

function MachineForm({ data, onChange, onClose, onSubmit, editing }: MachineFormProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-blue-600">
              {editing ? "Editar" : "Nueva"}
            </p>
            <h3 className="text-lg font-bold text-slate-900">Máquina</h3>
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
            <span className="text-slate-700">Hostname *</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.hostname}
              onChange={(e) => onChange({ ...data, hostname: e.target.value })}
              required
            />
          </label>

          <label className="block">
            <span className="text-slate-700">FQDN</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.fqdn ?? ""}
              onChange={(e) => onChange({ ...data, fqdn: e.target.value })}
            />
          </label>

          <label className="block">
            <span className="text-slate-700">IP</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.ipAddr ?? ""}
              onChange={(e) => onChange({ ...data, ipAddr: e.target.value })}
            />
          </label>

          <label className="block">
            <span className="text-slate-700">Ubicación</span>
            <input
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={data.location ?? ""}
              onChange={(e) => onChange({ ...data, location: e.target.value })}
            />
          </label>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={data.isActive}
              onChange={(e) => onChange({ ...data, isActive: e.target.checked })}
            />
            <span className="text-slate-700">Activa</span>
          </label>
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
            {editing ? "Guardar cambios" : "Crear máquina"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Td({ children, className }: CellProps) {
  return <td className={`px-4 py-3 text-sm text-slate-700 ${className ?? ""}`}>{children}</td>;
}

type MachineFiltersProps = {
  search: string;
  isActive: "" | "true" | "false";
  onSearchChange: (v: string) => void;
  onActiveChange: (v: "" | "true" | "false") => void;
};

function MachineFilters({ search, isActive, onSearchChange, onActiveChange }: MachineFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <input
        className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        placeholder="Buscar hostname, fqdn, IP, ubicación"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <select
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={isActive}
        onChange={(e) => onActiveChange(e.target.value as "" | "true" | "false")}
      >
        <option value="">Estado: Todos</option>
        <option value="true">Activa</option>
        <option value="false">Inactiva</option>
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
        Página {page} de {totalPages} ({total} máquinas)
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

type AssignFormProps = {
  users: User[];
  machines: Machine[];
  userId: number | "";
  machineId: number | "";
  onUserChange: (v: number | "") => void;
  onMachineChange: (v: number | "") => void;
  onSubmit: () => void;
  loading: boolean;
  message: string | null;
  error: string | null;
};

function AssignForm({
  users,
  machines,
  userId,
  machineId,
  onUserChange,
  onMachineChange,
  onSubmit,
  loading,
  message,
  error,
}: AssignFormProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <p className="text-sm font-semibold text-slate-900">Asignar usuario a máquina</p>
        <p className="text-xs text-slate-500">Selecciona usuario y máquina, luego asigna.</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <select
          className="min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          value={userId}
          onChange={(e) => onUserChange(e.target.value ? Number(e.target.value) : "")}
        >
          <option value="">Usuario</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.username} ({u.email ?? "sin correo"})
            </option>
          ))}
        </select>

        <select
          className="min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          value={machineId}
          onChange={(e) => onMachineChange(e.target.value ? Number(e.target.value) : "")}
        >
          <option value="">Máquina</option>
          {machines.map((m) => (
            <option key={m.id} value={m.id}>
              {m.hostname} ({m.ipAddr ?? "sin IP"})
            </option>
          ))}
        </select>

        <button
          onClick={onSubmit}
          disabled={!userId || !machineId || loading}
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Asignando..." : "Asignar"}
        </button>
      </div>
      {message && (
        <p className="mt-2 text-sm text-green-700 rounded-lg bg-green-50 px-3 py-2 border border-green-100">
          {message}
        </p>
      )}
      {error && (
        <p className="mt-2 text-sm text-red-700 rounded-lg bg-red-50 px-3 py-2 border border-red-100">
          {error}
        </p>
      )}
    </div>
  );
}
