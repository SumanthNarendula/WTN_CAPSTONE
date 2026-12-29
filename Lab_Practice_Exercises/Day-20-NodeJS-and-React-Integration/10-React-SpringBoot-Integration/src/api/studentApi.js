const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api/students';

async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || data?.details || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const studentApi = {
  getAll: () => request(BASE_URL),
  getById: (id) => request(`${BASE_URL}/${id}`),
  create: (student) => request(BASE_URL, { method: 'POST', body: JSON.stringify(student) }),
  update: (id, student) => request(`${BASE_URL}/${id}`, { method: 'PUT', body: JSON.stringify(student) }),
  remove: (id) => request(`${BASE_URL}/${id}`, { method: 'DELETE' }),
};
