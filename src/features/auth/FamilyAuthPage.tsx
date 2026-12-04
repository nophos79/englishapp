import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  extractAuthHashError,
  formatAuthError,
  getAuthRedirectUrl,
} from '../../services/authHelpers';
import { supabase } from '../../services/supabaseClient';

type AuthMode = 'login' | 'register' | 'forgot';

export function FamilyAuthPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hashError = extractAuthHashError(window.location.hash);
    if (hashError) {
      setError(hashError);
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
  }, []);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setMessage(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError(null);
    setMessage(null);
    const trimmedEmail = email.trim();
    try {
      if (mode === 'login') {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (err) throw err;
      } else if (mode === 'register') {
        const { error: err } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: getAuthRedirectUrl(),
          },
        });
        if (err) throw err;
        setMessage('Cuenta familiar creada. Si tu proyecto exige confirmación por email, revisa tu bandeja.');
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: getAuthRedirectUrl(),
        });
        if (err) throw err;
        setMessage(
          'Si existe una cuenta con ese email, hemos enviado un enlace de recuperación. Revisa tu bandeja de entrada (y spam) y abre el enlace en este dispositivo.',
        );
      }
    } catch (err) {
      setError(formatAuthError(err, 'No se pudo completar la autenticación.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-sky-100 via-emerald-50/40 to-amber-50/40 p-4">
      <div className="w-full max-w-md rounded-3xl border-2 border-sky-200 bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="./icon-192.png"
            alt="Mascota EnglishApp"
            className="mb-3 h-20 w-20 rounded-3xl shadow-md"
          />
          <h1 className="text-3xl font-black text-slate-900">EnglishApp</h1>
          <p className="mt-1 text-sm font-semibold text-slate-600">
            Acceso de cuenta familiar (solo para el Padre/Madre; los alumnos entran con su avatar sin email).
          </p>
        </div>

        {mode !== 'forgot' ? (
          <div className="mb-5 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`touch-target rounded-xl text-sm font-bold transition ${
                mode === 'login' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`touch-target rounded-xl text-sm font-bold transition ${
                mode === 'register' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600'
              }`}
            >
              Crear cuenta
            </button>
          </div>
        ) : (
          <div className="mb-5 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
            <p className="font-extrabold">Recuperar contraseña</p>
            <p className="mt-0.5 text-xs font-medium text-sky-800">
              Introduce el email de tu cuenta familiar y te enviaremos un enlace para crear una nueva contraseña.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="family-email" className="mb-1 block text-sm font-semibold text-slate-700">
              Email del Padre / Madre
            </label>
            <input
              id="family-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="familia@ejemplo.com"
              className="touch-target w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-blue-600 focus:outline-none"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <label htmlFor="family-password" className="mb-1 block text-sm font-semibold text-slate-700">
                Contraseña
              </label>
              <input
                id="family-password"
                type="password"
                required
                minLength={6}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="touch-target w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-blue-600 focus:outline-none"
              />
              {mode === 'login' && (
                <div className="mt-1.5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="touch-target inline-flex items-center px-1 text-xs font-bold text-blue-700 underline hover:text-blue-800"
                  >
                    ¿Has olvidado tu contraseña?
                  </button>
                </div>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}
          {message && (
            <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-duo btn-duo-green w-full px-4 py-3 text-base disabled:opacity-50"
          >
            {loading
              ? mode === 'forgot'
                ? 'Enviando enlace...'
                : 'Conectando...'
              : mode === 'login'
                ? 'Entrar a la cuenta familiar'
                : mode === 'register'
                  ? 'Registrar cuenta familiar'
                  : 'Enviar enlace de recuperación'}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="touch-target w-full rounded-2xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Volver a iniciar sesión
            </button>
          )}
        </form>

        <div className="mt-6 flex items-start gap-2 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>Privacidad garantizada: cero anuncios, cero rastreo y perfiles infantiles sin datos personales.</span>
        </div>
      </div>
    </div>
  );
}
