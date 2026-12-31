const DEFAULT_API_BASE_URL = 'https://dztech-one.vercel.app/api';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

const REQUEST_TIMEOUT_MS = 15000;

function buildHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(endpoint, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message =
        data.message ||
        data.error ||
        `Request failed with status ${response.status}`;
      const error = new Error(message);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutErr = new Error(
        'Request timed out. Please check your internet connection and try again.'
      );
      timeoutErr.isNetworkError = true;
      timeoutErr.status = 0;
      throw timeoutErr;
    }

    if (err instanceof TypeError || err.message === 'Network request failed') {
      const netErr = new Error(
        'Unable to connect to DzTech. Please check your internet connection and try again.'
      );
      netErr.isNetworkError = true;
      netErr.status = 0;
      throw netErr;
    }

    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  baseUrl: API_BASE_URL,

  async getHealth() {
    return request('/health');
  },

  async getProducts(category) {
    const query =
      category && category !== 'All'
        ? `?category=${encodeURIComponent(category)}`
        : '';
    return request(`/products${query}`);
  },

  async getProductById(id) {
    return request(`/products/${id}`);
  },

  async createProduct(productData, token) {
    return request('/products', {
      method: 'POST',
      headers: buildHeaders(token),
      body: JSON.stringify(productData),
    });
  },

  async updateProduct(id, productData, token) {
    return request(`/products/${id}`, {
      method: 'PUT',
      headers: buildHeaders(token),
      body: JSON.stringify(productData),
    });
  },

  async deleteProduct(id, token) {
    return request(`/products/${id}`, {
      method: 'DELETE',
      headers: buildHeaders(token),
    });
  },

  async register({ name, email, password }) {
    return request('/auth/register', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ name, email, password }),
    });
  },

  async login({ email, password }) {
    return request('/auth/login', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ email, password }),
    });
  },

  async getCurrentUser(token) {
    return request('/auth/me', {
      headers: buildHeaders(token),
    });
  },
};

export default api;
