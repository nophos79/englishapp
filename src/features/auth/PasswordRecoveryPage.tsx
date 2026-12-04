import { useState, type FormEvent } from 'react';
import { CheckCircle2, KeyRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatAuthError } from '../../services/authHelpers';
import { supabase } from '../../services/supabaseClient';

export function PasswordRecoveryPage() {
  const { user, clearPasswordRecovery } = useApp();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);

    if (newPassword.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setSaving(true);
    try {
      const { error: err } = await supabase.auth.updateUser({ password: newPassword });
      if (err) throw err;
      setSaved(true);
    } catch (err) {
      setError(formatAuthError(err, 'No se pudo actualizar la contraseña.'));
    } finally {
      setSaving(false);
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800">
            <KeyRound className="h-3.5 w-3.5" /> Recuperación de cuenta
          </span>
          <h1 className="mt-2 text-2xl font-black text-slate-900">Nueva contraseña</h1>
          {user?.email && (
            <p className="mt-1 text-sm font-semibold text-slate-600">
              Cuenta familiar: <span className="text-slate-900">{user.email}</span>
            </p>
          )}
        </div>

        {saved ? (
          <div className="space-y-4 text-center">
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
              <p className="text-base font-extrabold">¡Contraseña actualizada correctamente!</p>
              <p className="text-xs font-medium text-emerald-800">
                Ya puedes usar tu nueva contraseña para entrar en la cuenta familiar.
              </p>
            </div>
            <button
              type="button"
              onClick={clearPasswordRecovery}
              className="btn-duo btn-duo-green w-full px-4 py-3 text-base"
            >
              Entrar en EnglishApp
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="recovery-new-password" className="mb-1 block text-sm font-semibold text-slate-700">
                Nueva contraseña
              </label>
              <input
                id="recovery-new-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="touch-target w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="recovery-confirm-password" className="mb-1 block text-sm font-semibold text-slate-700">
                Repetir nueva contraseña
              </label>
              <input
                id="recovery-confirm-password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Vuelve a escribir la contraseña"
                className="touch-target w-full rounded-xl border border-slate-300 px-4 py-2.5 text-base focus:border-blue-600 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-duo btn-duo-green w-full px-4 py-3 text-base disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar nueva contraseña'}
            </button>

            <button
              type="button"
              onClick={clearPasswordRecovery}
              className="touch-target w-full rounded-2xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
