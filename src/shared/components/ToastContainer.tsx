import { useEffect } from "react";
import { useToastStore } from "../stores/toast.store";

const typeStyles: Record<string, string> = {
  info: "border-slate-200 text-slate-800",
  success: "border-green-200 text-green-800 bg-green-50",
  error: "border-red-200 text-red-800 bg-red-50",
};

export default function ToastContainer() {
  const { message, type, clear } = useToastStore();

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(clear, 4000);
    return () => clearTimeout(id);
  }, [message, clear]);

  if (!message) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg bg-white">
      <div className={typeStyles[type] ?? typeStyles.info}>{message}</div>
      <button className="text-blue-600 font-semibold" onClick={clear}>
        Cerrar
      </button>
    </div>
  );
}
