const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
};

// Paths that must never trigger a refresh attempt (would cause infinite loops
// or make no sense to retry after a credential failure).
const SKIP_REFRESH = new Set(['/auth/refresh', '/auth/login', '/auth/register']);

function doFetch(path: string, options: RequestOptions): Promise<Response> {
  return fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: options.body ? JSON.stringify(options.body) : undefined
  });
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  let response: Response;

  try {
    response = await doFetch(path, options);
  } catch {
    throw new Error(`Network error: cannot reach API at ${API_BASE_URL}. Check backend server and CORS config.`);
  }

  if (response.status === 401 && !SKIP_REFRESH.has(path)) {
    // Silently attempt to rotate the access token using the refresh token cookie.
    const refreshed = await doFetch('/auth/refresh', { method: 'POST' }).catch(() => null);

    if (refreshed?.ok) {
      // Refresh succeeded — retry the original request once with the new token.
      try {
        response = await doFetch(path, options);
      } catch {
        throw new Error(`Network error: cannot reach API at ${API_BASE_URL}. Check backend server and CORS config.`);
      }
    } else if (path !== '/auth/me') {
      // /auth/me failures are handled by AuthProvider (avoids redirect loops on
      // the login page). All other authenticated endpoints redirect to login.
      if (typeof window !== 'undefined') window.location.href = '/login';
      throw new Error('Session expired');
    }
  }

  if (!response.ok) {
    const err = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(err?.error?.message || `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}
