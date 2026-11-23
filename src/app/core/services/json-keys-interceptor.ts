import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map } from 'rxjs';

/** Lower-cases every key, at any depth: { Departmentname: 'IT' } becomes { departmentname: 'IT' }. */
function lowerKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(lowerKeys);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, v]) => [key.toLowerCase(), lowerKeys(v)]),
    );
  }
  return value;
}

/**
 * The models use lower-case names (the Oracle column names). Depending on how the Web API
 * serialises (PascalCase, camelCase or UPPERCASE) the same data can arrive with other casing,
 * so every JSON response is normalised once here instead of in each service.
 */
export const jsonKeysInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    map((event) =>
      event instanceof HttpResponse && event.body && typeof event.body === 'object'
        ? event.clone({ body: lowerKeys(event.body) })
        : event,
    ),
  );
