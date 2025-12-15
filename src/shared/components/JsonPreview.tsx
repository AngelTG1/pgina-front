import { useState } from "react";

type Props = {
  data: any;
  label?: string;
};

export function JsonPreview({ data, label = "Ver más" }: Props) {
  const [open, setOpen] = useState(false);
  if (data == null) return <>-</>;

  const safeString = (() => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  })();

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg border border-slate-200 px-3 py-1 text-xs text-blue-700 hover:bg-blue-50"
      >
        {label}
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <button
        onClick={() => setOpen(false)}
        className="rounded-lg border border-slate-200 px-3 py-1 text-xs text-blue-700 hover:bg-blue-50"
      >
        Ocultar
      </button>
      <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-slate-50 p-3 text-xs text-slate-800 border border-slate-200">
        {safeString}
      </pre>
    </div>
  );
}
