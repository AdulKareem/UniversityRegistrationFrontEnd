import { HttpErrorResponse } from '@angular/common/http';

/** Base URL of the Web API. Change it in one place (e.g. for production). */
export const API_URL = 'https://localhost:7199/api';

/** Pulls the message the API / Oracle (RAISE_APPLICATION_ERROR) sent back, or a fallback. */
export function apiError(err: unknown, fallback: string): string {
  if (err instanceof HttpErrorResponse) {
    const e = err.error;
    if (typeof e === 'string' && e.trim()) return e;
    // ASP.NET validation: { errors: { Course: ["The Course field is required."] } }
    if (e?.errors && typeof e.errors === 'object') {
      const messages = Object.values(e.errors as Record<string, string[]>).flat();
      if (messages.length) return messages.join(' ');
    }
    if (e?.message) return e.message;
    if (e?.detail) return e.detail;
    if (e?.title && err.status !== 400) return e.title;
    if (err.status === 0) return 'Cannot reach the server. Make sure the API is running.';
  }
  return fallback;
}
