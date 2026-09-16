const API_BASE_URL = 'http://localhost:3003/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };

  const token = localStorage.getItem('token');
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  const response = await fetch(url, config);

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Lỗi kết nối' }));
    throw new Error(error.error || error.message || 'Lỗi server');
  }

  return response.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string, role?: string) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, role }),
    }),

  verifyToken: () => request('/auth/verify'),

  forgotPassword: (email: string) =>
    request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (email: string, otp: string, newPassword: string) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, otp, newPassword }),
    }),

  verifyEmail: (email: string, otp: string) =>
    request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  // Menu Items
  getMenuItems: (params?: { status?: string; category?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.category) query.set('category', params.category);
    const qs = query.toString();
    return request(`/menu${qs ? `?${qs}` : ''}`);
  },

  getMenuItem: (id: number) => request(`/menu/${id}`),

  createMenuItem: (data: any) =>
    request('/menu', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateMenuItem: (id: number, data: any) =>
    request(`/menu/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updateMenuItemStatus: (id: number, status: string) =>
    request(`/menu/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteMenuItem: (id: number) =>
    request(`/menu/${id}`, {
      method: 'DELETE',
    }),

  // Reservations
  getReservations: (params?: { status?: string; date?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.date) query.set('date', params.date);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request(`/reservations${qs ? `?${qs}` : ''}`);
  },

  getReservation: (id: string) => request(`/reservations/${id}`),

  createReservation: (data: any) =>
    request('/reservations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateReservation: (id: string, data: any) =>
    request(`/reservations/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  updateReservationStatus: (id: string, status: string) =>
    request(`/reservations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteReservation: (id: string) =>
    request(`/reservations/${id}`, {
      method: 'DELETE',
    }),

  // Orders
  getOrders: (params?: { status?: string; user_id?: number; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.user_id) query.set('user_id', params.user_id.toString());
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request(`/orders${qs ? `?${qs}` : ''}`);
  },

  getOrder: (id: string) => request(`/orders/${id}`),

  createOrder: (data: any) =>
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateOrderStatus: (id: string, status: string) =>
    request(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  cancelOrder: (id: string) =>
    request(`/orders/${id}/cancel`, {
      method: 'PATCH',
    }),

  getUserOrders: (userId: number) => request(`/orders/user/${userId}`),

  // Payments (for reservation deposits)
  createPayment: (data: { reservation_id: string; amount: string; payment_method: string }) =>
    request('/payment/create', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getPaymentStatus: (reservationId: string) => request(`/payment/status/${reservationId}`),

  confirmPayment: (reservationId: string) =>
    request(`/payment/confirm/${reservationId}`, {
      method: 'PATCH',
    }),

  getPayments: () => request('/payment'),

  // Upload
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    const url = `${API_BASE_URL}/upload`;
    const token = localStorage.getItem('token');
    return fetch(url, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(async (response) => {
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Lỗi upload' }));
        throw new Error(error.error || 'Lỗi upload ảnh');
      }
      return response.json();
    });
  },

  // Chat
  sendChatMessage: (data: { guest_name?: string; guest_phone?: string; text: string }) =>
    request('/chat/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getConversations: (params?: { status?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    const qs = query.toString();
    return request(`/chat/conversations${qs ? `?${qs}` : ''}`);
  },

  getConversationMessages: (id: string) =>
    request(`/chat/conversations/${id}/messages`),

  sendAdminMessage: (conversationId: string, text: string) =>
    request(`/chat/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }),

  updateConversationStatus: (id: string, status: string) =>
    request(`/chat/conversations/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteConversation: (id: string) =>
    request(`/chat/conversations/${id}`, {
      method: 'DELETE',
    }),
};