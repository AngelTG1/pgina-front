import type { User } from "../../auth/types/user.types";

function toCsv(rows: string[][]) {
  return rows.map((r) => r.map((v) => `"${(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
}

export function ExportCsvButton({ users }: { users: User[] }) {
  const handleExport = () => {
    const headers = ["id", "username", "email", "role", "isActive", "2FA", "lastLogin"];
    const rows = users.map((u) => [
      String(u.id ?? ""),
      u.username,
      u.email ?? "",
      u.role,
      u.isActive ? "true" : "false",
      u.twoFactorEnabled ? "true" : "false",
      u.lastLogin ?? "",
    ]);
    const csv = toCsv([headers, ...rows]);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "users.csv";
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
