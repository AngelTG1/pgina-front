import type { UserMachineLink } from "../services/userMachine.service";

function toCsv(rows: string[][]) {
  return rows.map((r) => r.map((v) => `"${(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function ExportAssignmentsButton({ links }: { links: UserMachineLink[] }) {
  const handleExport = () => {
    const headers = ["id", "userId", "machineId", "isAllowed", "allowedFrom", "allowedTo"];
    const rows = links.map((l) => [
      String(l.id ?? ""),
      String(l.userId),
      String(l.machineId),
      l.isAllowed ? "true" : "false",
      l.allowedFrom ?? "",
      l.allowedTo ?? "",
    ]);
    const csv = toCsv([headers, ...rows]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "assignments.csv";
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
