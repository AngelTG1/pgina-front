import { useEffect, useState } from "react";
import { useAuthStore } from "../../../app/store";
import type { User } from "../../auth/types/user.types";
import { getUsers } from "../../users/services/users.service";
import { getMachines } from "../../machines/services/machines.service";
import type { Machine } from "../../machines/types/machines.types";
import {
  deleteUserMachine,
  listUserMachine,
  type UserMachineLink,
  updateUserMachine,
} from "../services/userMachine.service";
import { useToastStore } from "../../../shared/stores/toast.store";
import { ExportAssignmentsButton } from "../components/ExportAssignmentsButton";

export default function UserMachinePage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const [users, setUsers] = useState<User[]>([]);
  const [machines, setMachines] = useState<Machine[]>([]);
  const [links, setLinks] = useState<UserMachineLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [meta, setMeta] = useState<{ total: number; page: number; limit: number } | null>(null);
  const [filterUser, setFilterUser] = useState<number | "">("");
  const [filterMachine, setFilterMachine] = useState<number | "">("");
  const [filterAllowed, setFilterAllowed] = useState<"" | "true" | "false">("");
  const [reloadKey, setReloadKey] = useState(0);

  const [editLink, setEditLink] = useState<UserMachineLink | null>(null);
  const [editAllowedFrom, setEditAllowedFrom] = useState<string>("");
  const [editAllowedTo, setEditAllowedTo] = useState<string>("");
  const [editIsAllowed, setEditIsAllowed] = useState<boolean>(true);
  const [showConfirmId, setShowConfirmId] = useState<number | null>(null);
  const showToast = useToastStore((s) => s.show);

  useEffect(() => {
    if (!isAdmin) return;
    const loadUsers = async () => {
      try {
        const res = await getUsers({ limit: 200 });
        setUsers(res.data);
      } catch {
        setUsers([]);
      }
    };
    const loadMachines = async () => {
      try {
        const res = await getMachines({ limit: 200 });
        setMachines(res.data);
      } catch {
        setMachines([]);
      }
    };
    loadUsers();
    loadMachines();
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await listUserMachine({
          page,
          limit: pageSize,
          userId: filterUser || undefined,
          machineId: filterMachine || undefined,
          isAllowed:
            filterAllowed === ""
              ? undefined
              : filterAllowed === "true"
                ? true
                : false,
        });
        setLinks(res.data);
        setMeta(res.meta);
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "No se pudieron cargar las asignaciones";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [isAdmin, page, pageSize, filterUser, filterMachine, filterAllowed, reloadKey]);

  if (!isAdmin) {
    return (
      <div className="px-4 py-10 text-center text-slate-600">
        No tienes permisos para ver asignaciones.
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
          <h1 className="text-2xl font-bold text-slate-900">Asignaciones usuario-máquina</h1>
          <p className="text-sm text-slate-500">Vincula usuarios con máquinas permitidas.</p>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-6xl space-y-3">
        <Filters
          users={users}
          machines={machines}
          filterUser={filterUser}
          filterMachine={filterMachine}
          filterAllowed={filterAllowed}
          onUserChange={(v) => {
            setPage(1);
            setFilterUser(v);
          }}
          onMachineChange={(v) => {
            setPage(1);
            setFilterMachine(v);
          }}
          onAllowedChange={(v) => {
            setPage(1);
            setFilterAllowed(v);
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
          <ExportAssignmentsButton links={links} />
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading && (
          <div className="px-4 py-6 text-center text-slate-500">Cargando asignaciones...</div>
        )}

        {error && (
          <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border-b border-red-100">
            {error}
          </div>
        )}

        {!loading && links.length === 0 && !error && (
          <div className="px-4 py-6 text-center text-slate-500">No hay asignaciones.</div>
        )}

        {!loading && links.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <Th>ID</Th>
                  <Th>Usuario</Th>
                  <Th>Máquina</Th>
                  <Th>Permitido</Th>
                  <Th>Horario</Th>
                  <Th>Acciones</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {links.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50 transition">
                    <Td>{l.id}</Td>
                    <Td>{renderUser(users, l.userId)}</Td>
                    <Td>{renderMachine(machines, l.machineId)}</Td>
                    <Td>{l.isAllowed ? "Sí" : "No"}</Td>
                    <Td>
                      {l.allowedFrom || l.allowedTo
                        ? `${l.allowedFrom ?? "--"} - ${l.allowedTo ?? "--"}`
                        : "-"}
                    </Td>
                    <Td>
                      <div className="flex gap-2">
                        <button
                          className="rounded-lg border border-slate-200 px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                          onClick={() => {
                            setEditLink(l);
                            setEditAllowedFrom(formatTimeForInput(l.allowedFrom));
                            setEditAllowedTo(formatTimeForInput(l.allowedTo));
                            setEditIsAllowed(!!l.isAllowed);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          className="rounded-lg border border-red-200 px-3 py-1 text-sm font-semibold text-red-700 hover:bg-red-50"
                          onClick={() => setShowConfirmId(l.id)}
                        >
                          Eliminar
                        </button>
                      </div>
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

      {editLink && (
        <EditModal
          link={editLink}
          allowedFrom={editAllowedFrom}
          allowedTo={editAllowedTo}
          isAllowed={editIsAllowed}
          onAllowedFromChange={setEditAllowedFrom}
          onAllowedToChange={setEditAllowedTo}
          onIsAllowedChange={setEditIsAllowed}
          onClose={() => setEditLink(null)}
          onSave={async () => {
            if (!editLink) return;
            try {
              await updateUserMachine(editLink.id, {
                allowedFrom: toServerTime(editAllowedFrom),
                allowedTo: toServerTime(editAllowedTo),
                isAllowed: editIsAllowed,
              });
              setEditLink(null);
              setReloadKey((k) => k + 1);
              showToast("Asignación actualizada", "success");
            } catch (err: any) {
              setError(
                err?.response?.data?.message ||
                  err?.message ||
                  "No se pudo guardar la asignación"
              );
            }
          }}
        />
      )}

      {showConfirmId !== null && (
        <ConfirmModal
          title="Eliminar asignación"
          description="Esta acción no se puede deshacer. ¿Seguro que deseas eliminar la asignación?"
          onCancel={() => setShowConfirmId(null)}
          onConfirm={async () => {
            if (showConfirmId === null) return;
            try {
              await deleteUserMachine(showConfirmId);
              setReloadKey((k) => k + 1);
              showToast("Asignación eliminada", "success");
            } catch (err: any) {
              setError(
                err?.response?.data?.message ||
                  err?.message ||
                  "No se pudo eliminar la asignación"
              );
            } finally {
              setShowConfirmId(null);
            }
          }}
        />
      )}
    </div>
  );
}

type CellProps = {
  children: React.ReactNode;
};

function Th({ children }: CellProps) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </th>
  );
}

function Td({ children }: CellProps) {
  return <td className="px-4 py-3 text-sm text-slate-700">{children}</td>;
}

type FiltersProps = {
  users: User[];
  machines: Machine[];
  filterUser: number | "";
  filterMachine: number | "";
  filterAllowed: "" | "true" | "false";
  onUserChange: (v: number | "") => void;
  onMachineChange: (v: number | "") => void;
  onAllowedChange: (v: "" | "true" | "false") => void;
};

function Filters({
  users,
  machines,
  filterUser,
  filterMachine,
  filterAllowed,
  onUserChange,
  onMachineChange,
  onAllowedChange,
}: FiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <select
        className="min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={filterUser}
        onChange={(e) => onUserChange(e.target.value ? Number(e.target.value) : "")}
      >
        <option value="">Usuario: Todos</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.username} ({u.email ?? "sin correo"})
          </option>
        ))}
      </select>

      <select
        className="min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={filterMachine}
        onChange={(e) => onMachineChange(e.target.value ? Number(e.target.value) : "")}
      >
        <option value="">Máquina: Todas</option>
        {machines.map((m) => (
          <option key={m.id} value={m.id}>
            {m.hostname} ({m.ipAddr ?? "sin IP"})
          </option>
        ))}
      </select>

      <select
        className="min-w-[160px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={filterAllowed}
        onChange={(e) => onAllowedChange(e.target.value as "" | "true" | "false")}
      >
        <option value="">Permitido: Todos</option>
        <option value="true">Permitido</option>
        <option value="false">Denegado</option>
      </select>

      <button
        onClick={() => {
          onUserChange("");
          onMachineChange("");
          onAllowedChange("");
        }}
        className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
      >
        Limpiar
      </button>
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
        Página {page} de {totalPages} ({total} asignaciones)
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

function renderUser(users: User[], userId: number) {
  const u = users.find((x) => x.id === userId);
  return u ? `${u.username} (${u.email ?? "sin correo"})` : `User #${userId}`;
}

function renderMachine(machines: Machine[], machineId: number) {
  const m = machines.find((x) => x.id === machineId);
  return m ? `${m.hostname} (${m.ipAddr ?? "sin IP"})` : `Machine #${machineId}`;
}

function formatTimeForInput(value?: string | null) {
  if (!value) return "";
  // Espera HH:MM:SS -> devolvemos HH:MM
  return value.slice(0, 5);
}

function toServerTime(value: string) {
  if (!value) return undefined;
  // input HH:MM -> HH:MM:00
  return value.length === 5 ? `${value}:00` : value;
}

type EditModalProps = {
  link: UserMachineLink;
  allowedFrom: string;
  allowedTo: string;
  isAllowed: boolean;
  onAllowedFromChange: (v: string) => void;
  onAllowedToChange: (v: string) => void;
  onIsAllowedChange: (v: boolean) => void;
  onClose: () => void;
  onSave: () => void | Promise<void>;
};

function EditModal({
  link,
  allowedFrom,
  allowedTo,
  isAllowed,
  onAllowedFromChange,
  onAllowedToChange,
  onIsAllowedChange,
  onClose,
  onSave,
}: EditModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-blue-600">Editar</p>
            <h3 className="text-lg font-bold text-slate-900">
              Asignación #{link.id} (User {link.userId} - Machine {link.machineId})
            </h3>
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
            <span className="text-slate-700">Permitido</span>
            <select
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              value={isAllowed ? "true" : "false"}
              onChange={(e) => onIsAllowedChange(e.target.value === "true")}
            >
              <option value="true">Sí</option>
              <option value="false">No</option>
            </select>
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-slate-700">Desde (HH:MM)</span>
              <input
                type="time"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                value={allowedFrom}
                onChange={(e) => onAllowedFromChange(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="text-slate-700">Hasta (HH:MM)</span>
              <input
                type="time"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                value={allowedTo}
                onChange={(e) => onAllowedToChange(e.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            onClick={onSave}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700"
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

type ConfirmModalProps = {
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
};

function ConfirmModal({ title, description, onCancel, onConfirm }: ConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="border-b border-slate-200 px-5 py-3">
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        </div>
        <div className="px-5 py-4 text-sm text-slate-700">{description}</div>
        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
          <button
            onClick={onCancel}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-red-700"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}
