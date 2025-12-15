import type { Machine } from "../types/machines.types";

function toCsv(rows: string[][]) {
  return rows.map((r) => r.map((v) => `"${(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function ExportMachinesButton({ machines }: { machines: Machine[] }) {
  const handleExport = () => {
    const headers = ["id", "hostname", "fqdn", "ip", "location", "isActive", "createdAt"];
    const rows = machines.map((m) => [
      String(m.id ?? ""),
      m.hostname,
      m.fqdn ?? "",
      m.ipAddr ?? "",
      m.location ?? "",
      m.isActive ? "true" : "false",
      m.createdAt ?? "",
    ]);
    const csv = toCsv([headers, ...rows]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "machines.csv";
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
