import type { SessionLog } from "../types/session.types";

function toCsv(rows: string[][]) {
  return rows.map((r) => r.map((v) => `"${(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function ExportSessionsButton({ logs }: { logs: SessionLog[] }) {
  const handleExport = () => {
    const headers = ["id", "username", "userId", "eventType", "machineId", "hostname", "ip", "timestamp", "durationSeconds"];
    const rows = logs.map((l) => [
      String(l.id ?? ""),
      l.username ?? "",
      l.userId != null ? String(l.userId) : "",
      l.eventType,
      l.machineId != null ? String(l.machineId) : "",
      l.hostname ?? "",
      l.ipAddr ?? "",
      l.timestamp,
      l.durationSeconds != null ? String(l.durationSeconds) : "",
    ]);
    const csv = toCsv([headers, ...rows]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sessions.csv";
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
