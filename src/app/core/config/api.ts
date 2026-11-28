import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/** Base URL of the Web API. It comes from src/environments, so it is changed in one place only. */
export const API_URL: string = environment.apiUrl;

/** Shape of the error bodies the API can send (ProblemDetails / validation / plain message). */
interface ApiErrorBody {
  errors?: Record<string, string[]>;
  message?: string;
  detail?: string;
  title?: string;
}

/** Pulls the message the API / Oracle (RAISE_APPLICATION_ERROR) sent back, or a fallback. */
export function apiError(err: unknown, fallback: string): string {
  if (!(err instanceof HttpErrorResponse)) return fallback;

  if (err.status === 0) return 'Cannot reach the server. Make sure the API is running.';

  const body = err.error as string | ApiErrorBody | null;
  if (typeof body === 'string' && body.trim()) return body;

  if (body && typeof body === 'object') {
    // ASP.NET validation: { errors: { Course: ["The Course field is required."] } }
    if (body.errors && typeof body.errors === 'object') {
      const messages = Object.values(body.errors).flat();
      if (messages.length) return messages.join(' ');
    }
    if (body.message) return body.message;
    if (body.detail) return body.detail;
    if (body.title && err.status !== 400) return body.title;
  }

  if (err.status === 403) return 'You do not have permission to do this.';
  return fallback;
}
