import { describe, expect, it } from 'vitest';
import {
  extractAuthHashError,
  formatAuthError,
  getAuthRedirectUrl,
  isRecoveryHash,
} from '../../src/services/authHelpers';

describe('authHelpers', () => {
  describe('getAuthRedirectUrl', () => {
    it('returns origin plus pathname without hash fragment', () => {
      expect(
        getAuthRedirectUrl({
          origin: 'https://nophos79.github.io',
          pathname: '/englishapp/',
        }),
      ).toBe('https://nophos79.github.io/englishapp/');
    });

    it('supports root pathname', () => {
      expect(
        getAuthRedirectUrl({
          origin: 'http://localhost:5173',
          pathname: '/',
        }),
      ).toBe('http://localhost:5173/');
    });
  });

  describe('isRecoveryHash', () => {
    it('returns true for Supabase recovery hash tokens', () => {
      expect(isRecoveryHash('#access_token=abc&refresh_token=xyz&type=recovery')).toBe(true);
    });

    it('returns false when hash has an error or non-recovery type', () => {
      expect(isRecoveryHash('#error=access_denied&type=recovery')).toBe(false);
      expect(isRecoveryHash('#/parent')).toBe(false);
      expect(isRecoveryHash('')).toBe(false);
    });
  });

  describe('extractAuthHashError', () => {
    it('translates expired OTP link errors', () => {
      expect(
        extractAuthHashError('#error=access_denied&error_code=otp_expired&error_description=Link+expired'),
      ).toBe('El enlace de recuperación ha caducado o ya se ha utilizado. Solicita uno nuevo.');
    });

    it('translates generic access_denied link errors', () => {
      expect(extractAuthHashError('#error=access_denied')).toBe(
        'El enlace de recuperación no es válido o ha caducado. Solicita uno nuevo.',
      );
    });

    it('returns null for normal HashRouter or clean recovery hashes', () => {
      expect(extractAuthHashError('#/student')).toBeNull();
      expect(extractAuthHashError('#access_token=abc&type=recovery')).toBeNull();
      expect(extractAuthHashError('')).toBeNull();
    });
  });

  describe('formatAuthError', () => {
    it('translates common Supabase auth messages to Spanish', () => {
      expect(formatAuthError(new Error('Invalid login credentials'))).toBe(
        'Email o contraseña incorrectos.',
      );
      expect(formatAuthError(new Error('Email not confirmed'))).toBe(
        'Debes confirmar tu email antes de iniciar sesión. Revisa tu bandeja de entrada.',
      );
      expect(formatAuthError(new Error('User already registered'))).toBe(
        'Ya existe una cuenta familiar registrada con ese email.',
      );
      expect(formatAuthError(new Error('For security purposes, you can only request this after 45 seconds'))).toBe(
        'Espera un minuto antes de volver a intentarlo.',
      );
      expect(formatAuthError(new Error('New password should be different from the old password.'))).toBe(
        'La nueva contraseña debe ser distinta a la actual.',
      );
      expect(formatAuthError(new Error('Password should be at least 6 characters.'))).toBe(
        'La contraseña debe tener al menos 6 caracteres.',
      );
    });

    it('falls back gracefully for unknown errors', () => {
      expect(formatAuthError(null, 'Fallo genérico')).toBe('Fallo genérico');
      expect(formatAuthError(new Error('Custom backend message'))).toBe('Custom backend message');
    });
  });
});
