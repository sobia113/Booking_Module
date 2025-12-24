const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

// Get token from localStorage
const getToken = () => localStorage.getItem('auth_token');

// Set token in localStorage
const setToken = (token) => localStorage.setItem('auth_token', token);

// Remove token from localStorage
const removeToken = () => localStorage.removeItem('auth_token');

// API request helper
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Auth APIs
export const authAPI = {
  login: async (email, password) => {
    const response = await apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (response.success && response.data.token) {
      setToken(response.data.token);
    }
    
    return response;
  },

  logout: async () => {
    try {
      await apiRequest('/logout', {
        method: 'POST',
      });
    } finally {
      removeToken();
    }
  },

  me: async () => {
    return await apiRequest('/me');
  },
};

// Order APIs
export const orderAPI = {
  // Get all orders with filters
  getOrders: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiRequest(`/orders?${queryString}`);
  },

  // Get single order
  getOrder: async (id) => {
    return await apiRequest(`/orders/${id}`);
  },

  // Create new order
  createOrder: async (orderData) => {
    return await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },

  // Update order
  updateOrder: async (id, orderData) => {
    return await apiRequest(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderData),
    });
  },

  // Delete order
  deleteOrder: async (id) => {
    return await apiRequest(`/orders/${id}`, {
      method: 'DELETE',
    });
  },

  // Get statistics
  getStatistics: async () => {
    return await apiRequest('/orders-statistics');
  },
};

export { getToken, removeToken, setToken };
