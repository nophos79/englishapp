/**
 * Helpers for family-account authentication, password recovery URLs,
 * and Spanish error messages.
 */

export function getAuthRedirectUrl(
  loc: Pick<Location, 'origin' | 'pathname'> | undefined = typeof window !== 'undefined'
    ? window.location
    : undefined,
): string {
  if (!loc) return '/';
  // Omit any `#/...` hash so Supabase's implicit recovery `#access_token=...`
  // does not collide with HashRouter routes.
  return `${loc.origin}${loc.pathname}`;
}

export function isRecoveryHash(hash: string): boolean {
  if (!hash) return false;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return params.get('type') === 'recovery' && !params.get('error');
}

export function extractAuthHashError(hash: string): string | null {
  if (!hash) return null;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const error = params.get('error');
  const errorCode = params.get('error_code');
  const description = params.get('error_description');

  if (!error && !errorCode) return null;

  if (errorCode === 'otp_expired') {
    return 'El enlace de recuperación ha caducado o ya se ha utilizado. Solicita uno nuevo.';
  }
  if (error === 'access_denied' || errorCode === 'access_denied') {
    return 'El enlace de recuperación no es válido o ha caducado. Solicita uno nuevo.';
  }

  return description
    ? formatAuthError(description, 'El enlace de recuperación no es válido. Solicita uno nuevo.')
    : 'El enlace de recuperación no es válido. Solicita uno nuevo.';
}

export function formatAuthError(
  err: unknown,
  fallback = 'No se pudo completar la operación.',
): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : err && typeof err === 'object' && 'message' in err && typeof err.message === 'string'
          ? err.message
          : '';

  const message = raw.trim();
  if (!message) return fallback;

  if (/invalid login credentials/i.test(message)) {
    return 'Email o contraseña incorrectos.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Debes confirmar tu email antes de iniciar sesión. Revisa tu bandeja de entrada.';
  }
  if (/user already registered/i.test(message)) {
    return 'Ya existe una cuenta familiar registrada con ese email.';
  }
  if (/rate limit|only request this after/i.test(message)) {
    return 'Espera un minuto antes de volver a intentarlo.';
  }
  if (/different from the old password/i.test(message)) {
    return 'La nueva contraseña debe ser distinta a la actual.';
  }
  if (/at least 6 characters/i.test(message)) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }

  return message;
}
