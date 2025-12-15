import type { AdminAudit } from "../types/admin-audit.types";

function toCsv(rows: string[][]) {
  return rows.map((r) => r.map((v) => `"${(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function ExportAuditButton({ audits }: { audits: AdminAudit[] }) {
  const handleExport = () => {
    const headers = ["id", "adminUserId", "actionType", "targetTable", "targetId", "timestamp"];
    const rows = audits.map((a) => [
      String(a.id ?? ""),
      a.adminUserId != null ? String(a.adminUserId) : "",
      a.actionType,
      a.targetTable ?? "",
      a.targetId ?? "",
      a.timestamp,
    ]);
    const csv = toCsv([headers, ...rows]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "admin-audit.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
    >
      Exportar CSV
    </button>
  );
}
