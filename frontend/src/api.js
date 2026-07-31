const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('afrisats_token');
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('afrisats_token', token);
    } else {
      localStorage.removeItem('afrisats_token');
    }
  }

  get isAuthenticated() {
    return !!this.token;
  }

  get headers() {
    const h = { 'Content-Type': 'application/json' };
    if (this.token) h['Authorization'] = `Bearer ${this.token}`;
    return h;
  }

  async request(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: this.headers,
      ...options,
    });

    if (res.status === 401) {
      this.setToken(null);
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }

    const data = await res.json();
    if (!res.ok) {
      const msg = Array.isArray(data.message) ? data.message[0] : data.message || 'Request failed';
      throw new Error(msg);
    }
    return data;
  }

  // Auth
  register(body) {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(body) });
  }

  login(body) {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify(body) });
  }

  // Users
  getProfile() {
    return this.request('/users/profile');
  }

  updateProfile(body) {
    return this.request('/users/profile', { method: 'PATCH', body: JSON.stringify(body) });
  }

  // Categories
  getCategories() {
    return this.request('/categories');
  }

  // Products
  getProducts(params = {}) {
    const qs = new URLSearchParams();
    if (params.categoryId) qs.set('categoryId', params.categoryId);
    if (params.search) qs.set('search', params.search);
    if (params.sellerId) qs.set('sellerId', params.sellerId);
    if (params.take) qs.set('take', params.take);
    if (params.skip) qs.set('skip', params.skip);
    const query = qs.toString();
    return this.request(`/products${query ? `?${query}` : ''}`);
  }

  getProduct(id) {
    return this.request(`/products/${id}`);
  }

  createProduct(body) {
    return this.request('/products', { method: 'POST', body: JSON.stringify(body) });
  }

  updateProduct(id, body) {
    return this.request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
  }

  deleteProduct(id) {
    return this.request(`/products/${id}`, { method: 'DELETE' });
  }

  // Orders
  createOrder(productId) {
    return this.request('/orders', { method: 'POST', body: JSON.stringify({ productId }) });
  }

  getOrder(id) {
    return this.request(`/orders/${id}`);
  }

  getOrderHistory() {
    return this.request('/orders/history');
  }

  checkPaymentStatus(orderId) {
    return this.request(`/orders/${orderId}/payment-status`);
  }

  // Health
  getHealth() {
    return this.request('/health');
  }
}

export const api = new ApiClient();

