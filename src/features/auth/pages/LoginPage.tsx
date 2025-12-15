import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useLogin } from "../hooks/useLogin";
import { useAuthStore } from "../../../app/store";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const { submit, loading, error } = useLogin();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [useTotp, setUseTotp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // redirigir al home en efecto para evitar setState during render
  useEffect(() => {
    if (user) {
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  if (user) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const totpToSend = useTotp ? totpCode || undefined : undefined;
    if (!useTotp && totpCode) {
      setTotpCode("");
    }
    await submit(email, password, totpToSend);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.12),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.12),transparent_30%),radial-gradient(circle_at_50%_80%,rgba(16,185,129,0.12),transparent_30%)]" />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/10 shadow-2xl backdrop-blur-xl p-8">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">
            Panel
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            Iniciar sesión
          </h2>
          <p className="mt-1 text-sm text-slate-200/80">
            Ingresa tus credenciales para continuar.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-100">
            Correo electrónico
            <input
              className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white shadow-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200/40 placeholder:text-slate-200/70"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              required
            />
          </label>

          <label className="block text-sm font-medium text-slate-100">
            Contraseña
            <div className="mt-1 relative">
              <input
                className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 pr-11 text-white shadow-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200/40 placeholder:text-slate-200/70"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-2 flex items-center px-2 text-slate-200 hover:text-white transition"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M3 3l18 18" strokeLinecap="round" />
                    <path d="M10.6 10.6a3 3 0 014.8 3.4" />
                    <path d="M9.88 5.04A9.12 9.12 0 0121 12c-1.6 2.8-4.6 5.5-9 5.5a9.4 9.4 0 01-3.2-.55" />
                    <path d="M6.1 6.1A9.3 9.3 0 003 12c1.6 2.8 4.6 5.5 9 5.5a9.5 9.5 0 003.3-.6" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>

          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
            <div>
              <p className="text-sm font-medium text-slate-100">Código TOTP</p>
              <p className="text-xs text-slate-200/80">Actívalo si tu cuenta usa 2FA.</p>
            </div>
            <button
              type="button"
              onClick={() => setUseTotp((v) => !v)}
              aria-pressed={useTotp}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition duration-300 ease-out ${
                useTotp ? "bg-blue-500 shadow-md shadow-blue-500/40" : "bg-white/30"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition duration-300 ease-out ${
                  useTotp ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          <div
            className={`overflow-hidden transition-all duration-300 ease-out ${
              useTotp
                ? "max-h-40 opacity-100 mt-2 py-1"
                : "max-h-0 opacity-0 mt-0 py-0 pointer-events-none"
            }`}
          >
            <label className="block text-sm font-medium text-slate-100">
              Código TOTP (6 dígitos)
              <input
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white shadow-sm focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-200/40 placeholder:text-slate-200/70"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
              />
            </label>
          </div>

          {error && (
            <p className="rounded-lg border border-red-200/60 bg-red-500/10 px-3 py-2 text-sm text-red-100">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-500 px-4 py-2.5 text-white font-semibold shadow-lg shadow-blue-500/40 transition hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-80"
            disabled={loading}
          >
            {loading ? "Ingresando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
