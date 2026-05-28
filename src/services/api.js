const API_BASE_URL = 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Ocurrió un error inesperado.');
  }
  
  return data;
}

export const api = {
  // Autenticación
  async login(email, password) {
    const data = await request('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  async register(name, email, password, role, phone) {
    const data = await request('/auth/register', {
      method: 'POST',
      body: { name, email, password, role, phone }
    });
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  async getMe() {
    return request('/auth/me');
  },

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Canchas
  async getCourts(type = 'Todos') {
    const queryParam = type !== 'Todos' ? `?type=${encodeURIComponent(type)}` : '';
    return request(`/courts${queryParam}`);
  },

  async getCourt(id) {
    return request(`/courts/${id}`);
  },

  async createCourt(courtData) {
    return request('/courts', {
      method: 'POST',
      body: courtData
    });
  },

  async updateCourt(id, courtData) {
    return request(`/courts/${id}`, {
      method: 'PUT',
      body: courtData
    });
  },

  async deleteCourt(id) {
    return request(`/courts/${id}`, {
      method: 'DELETE'
    });
  },

  // Reservas
  async getReservations() {
    return request('/reservations');
  },

  async createReservation(reservationData) {
    return request('/reservations', {
      method: 'POST',
      body: reservationData
    });
  },

  async updateReservationStatus(id, status) {
    return request(`/reservations/${id}/status`, {
      method: 'PUT',
      body: { status }
    });
  },

  // Estadísticas
  async getAdminStats() {
    return request('/stats/admin');
  },

  async getOwnerStats() {
    return request('/stats/owner');
  }
};
