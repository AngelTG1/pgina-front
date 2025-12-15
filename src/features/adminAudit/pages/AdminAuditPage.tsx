import { useEffect, useState } from "react";
import { useAuthStore } from "../../../app/store";
import type { AdminAudit, AdminAuditMeta } from "../types/admin-audit.types";
import { getAdminAudit } from "../services/admin-audit.service";
import type { User } from "../../auth/types/user.types";
import { getUsers } from "../../users/services/users.service";
import { ExportAuditButton } from "../components/ExportAuditButton";
import { JsonPreview } from "../../../shared/components/JsonPreview";

export default function AdminAuditPage() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === "admin";

  const [audits, setAudits] = useState<AdminAudit[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<AdminAuditMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filterAction, setFilterAction] = useState("");
  const [filterTable, setFilterTable] = useState("");
  const [filterUser, setFilterUser] = useState<number | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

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
    loadUsers();
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;
    const fetch = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getAdminAudit({
          page,
          limit: pageSize,
          actionType: filterAction || undefined,
          targetTable: filterTable || undefined,
          adminUserId: filterUser || undefined,
          from: from || undefined,
          to: to || undefined,
        });
        setAudits(res.data);
        setMeta(res.meta);
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo cargar el historial de auditoría";
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [isAdmin, page, pageSize, filterAction, filterTable, filterUser, from, to]);

  if (!isAdmin) {
    return (
      <div className="px-4 py-10 text-center text-slate-600">
        No tienes permisos para ver auditoría.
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
          <h1 className="text-2xl font-bold text-slate-900">Auditoría</h1>
          <p className="text-sm text-slate-500">Acciones realizadas por administradores.</p>
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-6xl space-y-3">
        <Filters
          filterAction={filterAction}
          filterTable={filterTable}
          filterUser={filterUser}
          from={from}
          to={to}
          users={users}
          onActionChange={(v) => {
            setPage(1);
            setFilterAction(v);
          }}
          onTableChange={(v) => {
            setPage(1);
            setFilterTable(v);
          }}
          onUserChange={(v) => {
            setPage(1);
            setFilterUser(v);
          }}
          onFromChange={(v) => {
            setPage(1);
            setFrom(v);
          }}
          onToChange={(v) => {
            setPage(1);
            setTo(v);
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
          <ExportAuditButton audits={audits} />
        </div>
      </div>

      <div className="mx-auto mt-4 max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading && (
          <div className="px-4 py-6 text-center text-slate-500">Cargando auditoría...</div>
        )}

        {error && (
          <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border-b border-red-100">
            {error}
          </div>
        )}

        {!loading && audits.length === 0 && !error && (
          <div className="px-4 py-6 text-center text-slate-500">No hay registros.</div>
        )}

        {!loading && audits.length > 0 && (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <Th>Fecha</Th>
                  <Th>Admin</Th>
                  <Th>Acción</Th>
                  <Th>Tabla</Th>
                  <Th>Target</Th>
                  <Th>Detalles</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {audits.map((a) => (
                  <tr key={a.id ?? `${a.actionType}-${a.timestamp}`} className="hover:bg-slate-50">
                    <Td>{formatDate(a.timestamp)}</Td>
                    <Td>{renderUser(users, a.adminUserId)}</Td>
                    <Td className="font-semibold text-slate-900">{a.actionType}</Td>
                    <Td>{a.targetTable ?? "-"}</Td>
                    <Td>{a.targetId ?? "-"}</Td>
                    <Td>
                      <JsonPreview data={a.details} label="Ver detalles" />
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
    </div>
  );
}

type CellProps = { children: React.ReactNode; className?: string };

function Th({ children }: CellProps) {
  return (
    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </th>
  );
}

function Td({ children, className }: CellProps) {
  return (
    <td className={`px-4 py-3 align-top text-sm text-slate-700 ${className ?? ""}`}>
      {children}
    </td>
  );
}

type FiltersProps = {
  filterAction: string;
  filterTable: string;
  filterUser: number | "";
  from: string;
  to: string;
  users: User[];
  onActionChange: (v: string) => void;
  onTableChange: (v: string) => void;
  onUserChange: (v: number | "") => void;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
};

function Filters({
  filterAction,
  filterTable,
  filterUser,
  from,
  to,
  users,
  onActionChange,
  onTableChange,
  onUserChange,
  onFromChange,
  onToChange,
}: FiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <input
        className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        placeholder="Acción (e.g., CREATE_USER)"
        value={filterAction}
        onChange={(e) => onActionChange(e.target.value)}
      />
      <input
        className="w-full max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        placeholder="Tabla (users, machines...)"
        value={filterTable}
        onChange={(e) => onTableChange(e.target.value)}
      />
      <select
        className="min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={filterUser}
        onChange={(e) => onUserChange(e.target.value ? Number(e.target.value) : "")}
      >
        <option value="">Admin: Todos</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>
            {u.username} ({u.email ?? "sin correo"})
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={from}
        onChange={(e) => onFromChange(e.target.value)}
      />
      <input
        type="datetime-local"
        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        value={to}
        onChange={(e) => onToChange(e.target.value)}
      />
      <button
        onClick={() => {
          onActionChange("");
          onTableChange("");
          onUserChange("");
          onFromChange("");
          onToChange("");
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
        Página {page} de {totalPages} ({total} registros)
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

function renderUser(users: User[], id?: number | null) {
  if (id == null) return "N/D";
  const u = users.find((x) => x.id === id);
  return u ? `${u.username} (${u.email ?? "sin correo"})` : `User #${id}`;
}

function formatDate(ts: string) {
  const d = new Date(ts);
  return d.toLocaleString();
}
