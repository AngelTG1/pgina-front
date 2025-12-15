type Setup2FAProps = {
  onClose: () => void;
  onSetup: () => void;
  onVerify: () => void;
  setup: { otpauthUrl: string; base32: string } | null;
  code: string;
  onCodeChange: (v: string) => void;
  loading: boolean;
  message: string | null;
  error: string | null;
};

export function Setup2FA({
  onClose,
  onSetup,
  onVerify,
  setup,
  code,
  onCodeChange,
  loading,
  message,
  error,
}: Setup2FAProps) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-blue-600">Configurar 2FA</p>
            <h3 className="text-lg font-bold text-slate-900">Autenticación de dos factores</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-50"
          >
            Cerrar
          </button>
        </div>

        <div className="px-5 py-6 space-y-3 text-sm">
          <p className="text-slate-600">
            Genera un código TOTP y verifica para habilitar 2FA en tu cuenta. Usa tu app de
            autenticación (Google Authenticator, Authy, etc.) para escanear el código.
          </p>

          {!setup && (
            <button
              onClick={onSetup}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Generando..." : "Generar código"}
            </button>
          )}

          {setup && (
            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-700">Secret (base32):</p>
              <code className="block rounded-lg bg-white px-3 py-2 text-xs text-slate-800 shadow-inner break-all">
                {setup.base32}
              </code>
              <p className="text-xs text-slate-600">
                Otpauth URL:{" "}
                <span className="font-mono text-xs break-all text-slate-800">{setup.otpauthUrl}</span>
              </p>
            </div>
          )}

          {setup && (
            <label className="block">
              <span className="text-slate-700">Código TOTP</span>
              <input
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                value={code}
                onChange={(e) => onCodeChange(e.target.value)}
                placeholder="123456"
              />
            </label>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 border border-red-100">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 border border-green-100">
              {message}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Cerrar
          </button>
          <button
            onClick={onVerify}
            disabled={!setup || loading}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-60"
          >
            Verificar 2FA
          </button>
        </div>
      </div>
    </div>
  );
}
