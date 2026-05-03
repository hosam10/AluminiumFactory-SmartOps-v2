/**
 * API service for connecting to the backend
 * דפדפן (localhost) → תמיד localhost:3000. Expo Go (טלפון) → EXPO_PUBLIC_API_URL (IP של המחשב)
 */

import { Platform } from 'react-native';

const API_BASE_URL =
  Platform.OS === 'web'
    ? 'http://localhost:3000/api'
    : (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api');

if (__DEV__) {
  console.log('API_BASE_URL:', API_BASE_URL, Platform.OS === 'web' ? '(דפדפן)' : '(Expo Go)');
}

// Get token from storage
const getToken = async (): Promise<string | null> => {
  try {
    const { storage } = await import('./storage');
    return await storage.getItem('token');
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

// Save token to storage
const saveToken = async (token: string): Promise<void> => {
  try {
    const { storage } = await import('./storage');
    await storage.setItem('token', token);
  } catch (error) {
    console.error('Error saving token:', error);
  }
};

// Remove token from storage
const removeToken = async (): Promise<void> => {
  try {
    const { storage } = await import('./storage');
    await storage.removeItem('token');
  } catch (error) {
    console.error('Error removing token:', error);
  }
};

// Timeout for API requests (Expo Go on WiFi can be slow) – 25 seconds
const REQUEST_TIMEOUT_MS = 25000;

// API request helper
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<any> => {
  const token = await getToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(typeof options.headers === 'object' && options.headers !== null && !(options.headers instanceof Headers)
      ? (options.headers as Record<string, string>)
      : {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE_URL}${endpoint}`;
  const controller = new AbortController();
  let timeoutId: ReturnType<typeof setTimeout> | null = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    console.log('API Request:', url, options.method || 'GET');
    
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }

    console.log('Response status:', response.status, response.statusText);

    let data;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      try {
        data = await response.json();
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
        const text = await response.text();
        console.error('Response text:', text);
        throw new Error('Invalid JSON response from server');
      }
    } else {
      const text = await response.text();
      console.error('Non-JSON response:', text);
      throw new Error('Server returned non-JSON response');
    }

    if (!response.ok) {
      if (response.status === 401) {
        await removeToken();
        throw new Error('ההתחברות פגה. יש להתחבר מחדש.');
      }
      console.error('API Error Response:', data);
      console.error('Status:', response.status);
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    console.log('API Response data:', JSON.stringify(data, null, 2));
    return data;
  } catch (error: any) {
    if (timeoutId) clearTimeout(timeoutId);
    console.error('API request error:', error);
    console.error('API URL:', `${API_BASE_URL}${endpoint}`);
    const msg = error?.message || '';
    const isTimeout =
      error?.name === 'AbortError' ||
      msg.includes('Network request timed out') ||
      msg.includes('timed out');
    const isNetwork =
      msg === 'Failed to fetch' || msg.includes('Network request failed') || msg.includes('Load failed');
    if (isTimeout || isNetwork) {
      const hint = !API_BASE_URL.includes('localhost')
        ? ' וודא: 1) הבקאנד רץ (npm start ב-alumFactory-backend). 2) הטלפון והמחשב באותו Wi‑Fi. 3) ב-.env EXPO_PUBLIC_API_URL עם אותו IP שמופיע ב-Metro (exp://...). 4) חומת אש לא חוסמת פורט 3000.'
        : ' וודא שהבקאנד רץ (פורט 3000).';
      throw new Error(`לא ניתן להתחבר לשרת (${isTimeout ? 'timeout' : 'רשת'}). ${API_BASE_URL}.${hint}`);
    }
    if (error.message) {
      throw error;
    }
    throw new Error(`שגיאת רשת: ${msg || 'לא ידוע'}`);
  }
};

// Auth API
export const authAPI = {
  signup: async (name: string, email: string, password: string, factoryName?: string) => {
    try {
    const response = await apiRequest('/auth/signup', {
      method: 'POST',
        body: JSON.stringify({ name, email, password, factoryName }),
    });
    
    if (response.success && response.data.token) {
      await saveToken(response.data.token);
    }
    
    return response;
    } catch (error: any) {
      // Return error response in the same format
      return {
        success: false,
        message: error?.message || 'Signup failed. Please try again.',
      };
    }
  },

  login: async (email: string, password: string) => {
    try {
      console.log('Calling login API:', `${API_BASE_URL}/auth/login`);
      console.log('Login payload:', { email, password: '***' });
      
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      console.log('Login API response:', JSON.stringify(response, null, 2));
      
      // Save token if it exists in the response
      if (response && response.success && response.data && response.data.token) {
        console.log('Saving token...');
        await saveToken(response.data.token);
        const savedToken = await getToken();
        console.log('Token saved successfully:', savedToken ? 'Yes' : 'No');
      } else {
        console.warn('No token in response:', response);
      }
      
      return response;
    } catch (error: any) {
      console.error('Login API error:', error);
      console.error('Error details:', {
        message: error.message,
        apiUrl: `${API_BASE_URL}/auth/login`,
        stack: error.stack,
      });
      throw error;
    }
  },

  logout: async () => {
    await removeToken();
  },

  getCurrentUser: async () => {
    return await apiRequest('/auth/me');
  },
};

// Products API
export const productsAPI = {
  getAll: async () => {
    const response = await apiRequest('/products');
    return response;
  },

  getById: async (id: string) => {
    const response = await apiRequest(`/products/${id}`);
    return response.data;
  },

  create: async (product: any) => {
    const response = await apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    });
    return response;
  },

  update: async (id: string, product: any) => {
    const response = await apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    });
    return response;
  },

  delete: async (id: string) => {
    await apiRequest(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};

// Customers API
export const customersAPI = {
  getAll: async () => {
    const response = await apiRequest('/customers');
    return response;
  },

  getById: async (id: string) => {
    const response = await apiRequest(`/customers/${id}`);
    return response;
  },

  create: async (customer: any) => {
    const response = await apiRequest('/customers', {
      method: 'POST',
      body: JSON.stringify(customer),
    });
    return response;
  },

  update: async (id: string, customer: any) => {
    const response = await apiRequest(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customer),
    });
    return response;
  },

  delete: async (id: string) => {
    const response = await apiRequest(`/customers/${id}`, {
      method: 'DELETE',
    });
    return response;
  },
};

// Orders API
export const ordersAPI = {
  getAll: async () => {
    const response = await apiRequest('/orders');
    return response;
  },

  getById: async (id: string) => {
    const response = await apiRequest(`/orders/${id}`);
    return response;
  },

  create: async (order: any) => {
    const response = await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });
    return response;
  },

  update: async (id: string, order: any) => {
    const response = await apiRequest(`/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(order),
    });
    return response;
  },

  delete: async (id: string) => {
    const response = await apiRequest(`/orders/${id}`, {
      method: 'DELETE',
    });
    return response;
  },
};

// Measurements API
export const measurementsAPI = {
  getAll: async (orderId?: string) => {
    const endpoint = orderId ? `/measurements?orderId=${orderId}` : '/measurements';
    const response = await apiRequest(endpoint);
    return response;
  },

  getById: async (id: string) => {
    const response = await apiRequest(`/measurements/${id}`);
    return response;
  },

  create: async (measurement: any) => {
    const response = await apiRequest('/measurements', {
      method: 'POST',
      body: JSON.stringify(measurement),
    });
    return response;
  },

  update: async (id: string, measurement: any) => {
    const response = await apiRequest(`/measurements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(measurement),
    });
    return response;
  },

  delete: async (id: string) => {
    const response = await apiRequest(`/measurements/${id}`, {
      method: 'DELETE',
    });
    return response;
  },
};

// Measurement Types API
export const measurementTypesAPI = {
  getAll: async () => {
    const response = await apiRequest('/measurement-types');
    return response.data || [];
  },
};

// Admin API (requires admin role token)
export const adminAPI = {
  getUsers: async () => {
    const response = await apiRequest('/admin/users');
    return response;
  },
  setUserActive: async (userId: number, isActive: boolean) => {
    const response = await apiRequest(`/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    });
    return response;
  },
  setUserRole: async (userId: number, role: string) => {
    const response = await apiRequest(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
    return response;
  },
  createUser: async (data: { name: string; email: string; password: string; factoryName?: string; role?: string }) => {
    const response = await apiRequest('/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
        factoryName: data.factoryName || undefined,
        role: data.role || 'Staff',
      }),
    });
    return response;
  },
};

