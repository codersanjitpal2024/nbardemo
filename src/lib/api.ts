const API_BASE = '/api';

export function getStoredToken(): string | null {
  return localStorage.getItem('nbar_token');
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem('nbar_token', token);
  else localStorage.removeItem('nbar_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  const contentType = res.headers.get('content-type') || '';
  const text = await res.text();

  // Protect against SPA hosts (Vercel/Netlify) returning index.html for /api/* routes
  if (!contentType.includes('application/json')) {
    throw new Error('Backend API unavailable (non-JSON response).');
  }

  const data = text ? JSON.parse(text) : {};
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body instanceof FormData ? body : JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  upload: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return request<{ url: string; storage: string }>('/upload', {
      method: 'POST',
      body: fd,
    });
  },
};
