export const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  `${window.location.protocol}//${window.location.hostname}:8000`;

export function mediaUrl(value) {
  if (!value) return '';
  if (value.startsWith('http')) return value;
  return `${API_BASE}${value}`;
}

export function formatApiError(data) {
  if (!data) return 'Request failed';
  if (typeof data === 'string') return data;
  if (Array.isArray(data)) return data.map(formatApiError).join(', ');
  if (typeof data === 'object')
    return Object.entries(data)
      .map(([k, v]) => `${k}: ${formatApiError(v)}`)
      .join(' | ');
  return String(data);
}

async function refreshAccessToken() {
  const refresh = localStorage.getItem('refreshToken');
  if (!refresh) return '';
  const res = await fetch(`${API_BASE}/api/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.access) {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    throw new Error('Session expired. Please log in again.');
  }
  localStorage.setItem('accessToken', data.access);
  if (data.refresh) localStorage.setItem('refreshToken', data.refresh);
  return data.access;
}

export async function apiRequest(
  path,
  { method = 'GET', token, body, isForm = false, retry = true } = {}
) {
  const headers = {};
  const activeToken = token ? localStorage.getItem('accessToken') || token : '';
  if (activeToken) headers.Authorization = `Bearer ${activeToken}`;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
    });
  } catch (networkErr) {
    throw new Error('Cannot reach the server. Make sure Django is running on port 8000.');
  }

  const ct = res.headers.get('content-type') || '';
  const data = ct.includes('application/json') ? await res.json().catch(() => null) : null;

  if (res.status === 401 && retry && activeToken) {
    try {
      await refreshAccessToken();
    } catch {
      throw new Error('Session expired. Please log in again.');
    }
    return apiRequest(path, {
      method,
      token: localStorage.getItem('accessToken'),
      body,
      isForm,
      retry: false,
    });
  }

  if (!res.ok) {
    if (!ct.includes('application/json')) {
      throw new Error(`Server error (${res.status}). Make sure Django is running.`);
    }
    throw new Error(formatApiError(data));
  }

  return data;
}

export function labelize(value) {
  return String(value || '')
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase());
}

export function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short' }).format(
    new Date(value)
  );
}

export function dateRange(start, end) {
  return `${formatDate(start)} – ${end ? formatDate(end) : 'Present'}`;
}

export function appendFormValue(form, key, value) {
  if (value === null || value === undefined || value === '') return;
  form.append(key, value);
}
