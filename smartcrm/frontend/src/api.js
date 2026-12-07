const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error(body.detail || `Request failed (${response.status})`)
  }
  if (response.status === 204) return null
  return response.json()
}

export const api = {
  stats: () => request('/api/dashboard/stats'),
  leads: (search = '') => request(`/api/leads${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  createLead: (data) => request('/api/leads', { method: 'POST', body: JSON.stringify(data) }),
  updateLead: (id, data) => request(`/api/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteLead: (id) => request(`/api/leads/${id}`, { method: 'DELETE' }),
}
