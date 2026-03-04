const getToken = () => localStorage.getItem('healthcare_coordination_token');

export const api = {
  async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getToken();
    const res = await fetch(`/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(err.message || `Request failed: ${res.status}`);
    }
    if (res.status === 204) return undefined as T;
    return res.json();
  },
  get: <T>(path: string) => api.request<T>(path),
  post: <T>(path: string, body: unknown) =>
    api.request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    api.request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
};
