import ip from '../ip';

const TOKEN_KEY = 'edunexus-token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function api(path, options = {}) {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (!isFormData && options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${ip}/api${path}`, {
    ...options,
    headers,
    body: isFormData || typeof options.body === 'string' || options.body === undefined
      ? options.body
      : JSON.stringify(options.body)
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    const error = new Error(data?.message || data || `Request failed (${response.status})`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const authApi = {
  login: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }),
  register: (payload) => api('/auth/register', { method: 'POST', body: payload }),
  me: () => api('/auth/me')
};

export const teachersApi = {
  list: (query = '') => api(`/teachers${query ? `?${query}` : ''}`),
  get: (userId) => api(`/teachers/${userId}`),
  follow: (userId) => api(`/teachers/${userId}/follow`, { method: 'POST' }),
  updateMe: (payload) => api('/teachers/me/profile', { method: 'PATCH', body: payload })
};

export const coursesApi = {
  list: () => api('/courses'),
  mine: () => api('/courses/mine'),
  create: (payload) => api('/courses', { method: 'POST', body: payload }),
  update: (id, payload) => api(`/courses/${id}`, { method: 'PATCH', body: payload })
};

export const sessionsApi = {
  list: () => api('/sessions'),
  get: (id) => api(`/sessions/${id}`),
  create: (payload) => api('/sessions', { method: 'POST', body: payload }),
  update: (id, payload) => api(`/sessions/${id}`, { method: 'PATCH', body: payload })
};

export const bookingsApi = {
  mine: () => api('/bookings/mine'),
  create: (sessionId) => api('/bookings', { method: 'POST', body: { sessionId } })
};

export const paymentsApi = {
  checkout: (bookingId, provider = 'mock') => api(`/payments/bookings/${bookingId}/checkout`, { method: 'POST', body: { provider } }),
  attempt: (attemptId) => api(`/payments/attempts/${attemptId}`),
  mockComplete: (payload) => api('/webhooks/mock', { method: 'POST', body: payload })
};

export const announcementsApi = {
  list: () => api('/announcements'),
  create: (payload) => api('/announcements', { method: 'POST', body: payload })
};

export const assignmentsApi = {
  list: () => api('/assignments'),
  create: (payload) => api('/assignments', { method: 'POST', body: payload })
};

export const financeApi = {
  wallet: () => api('/finance/wallet'),
  withdraw: (payload) => api('/finance/withdrawals', { method: 'POST', body: payload })
};

export const adminApi = {
  dashboard: () => api('/admin/dashboard'),
  users: () => api('/admin/users'),
  teachers: () => api('/admin/teachers'),
  courses: () => api('/admin/courses'),
  transactions: () => api('/admin/transactions'),
  withdrawals: () => api('/admin/withdrawals'),
  updateWithdrawal: (id, payload) => api(`/admin/withdrawals/${id}`, { method: 'PATCH', body: payload }),
  verifyTeacher: (userId) => api(`/admin/teachers/${userId}/verify`, { method: 'POST' })
};

export const whiteboardApi = {
  get: (sessionId) => api(`/whiteboards/${sessionId}`),
  save: (sessionId, payload) => api(`/whiteboards/${sessionId}`, { method: 'PUT', body: payload })
};

export async function uploadApi(file) {
  const form = new FormData();
  form.append('file', file);
  return api('/uploads', { method: 'POST', body: form });
}
