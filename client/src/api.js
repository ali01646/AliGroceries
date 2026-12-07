const API_BASE = '/api';

function getHeaders(extra = {}) {
  const token = localStorage.getItem('ali_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: getHeaders(options.headers),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  getSettings: () => request('/settings'),
  getCategories: () => request('/categories'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.subcategory && params.subcategory !== 'all') qs.set('subcategory', params.subcategory);
    if (params.search) qs.set('search', params.search);
    if (params.sort) qs.set('sort', params.sort);
    if (params.discountOnly) qs.set('discountOnly', '1');
    if (params.maxPrice) qs.set('maxPrice', String(params.maxPrice));
    const query = qs.toString();
    return request(`/products${query ? `?${query}` : ''}`);
  },
  getReviews: (productId) => request(`/products/${productId}/reviews`),
  addReview: (productId, payload) =>
    request(`/products/${productId}/reviews`, { method: 'POST', body: JSON.stringify(payload) }),
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => request('/auth/me'),
  validatePromo: (code, subtotal) =>
    request('/promo/validate', { method: 'POST', body: JSON.stringify({ code, subtotal }) }),
  verifyDemoPayment: (payload) =>
    request('/payments/demo/verify', { method: 'POST', body: JSON.stringify(payload) }),
  placeOrder: (payload) =>
    request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
  getMyOrders: () => request('/orders/my'),
  trackOrder: (code) => request(`/orders/track/${encodeURIComponent(code)}`),
  admin: {
    getStats: () => request('/admin/stats'),
    getOrders: () => request('/admin/orders'),
    updateOrderStatus: (id, status) =>
      request(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    createProduct: (payload) =>
      request('/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
    updateProduct: (id, payload) =>
      request(`/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),
    getPromos: () => request('/admin/promos'),
    createPromo: (payload) =>
      request('/admin/promos', { method: 'POST', body: JSON.stringify(payload) }),
    togglePromo: (code) =>
      request(`/admin/promos/${encodeURIComponent(code)}`, { method: 'PATCH' }),
    getCustomers: () => request('/admin/customers'),
    getStaff: () => request('/admin/staff'),
    createStaff: (payload) =>
      request('/admin/staff', { method: 'POST', body: JSON.stringify(payload) }),
    updateStaff: (id, payload) =>
      request(`/admin/staff/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    deleteStaff: (id) => request(`/admin/staff/${id}`, { method: 'DELETE' }),
    getReviews: () => request('/admin/reviews'),
    deleteReview: (id) => request(`/admin/reviews/${id}`, { method: 'DELETE' }),
    getSettings: () => request('/admin/settings'),
    updateSettings: (payload) =>
      request('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  },
};
