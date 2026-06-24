import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://villageflow.onrender.com/api';
export const BASE_URL = 'https://villageflow.onrender.com';

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  
  // Normalize slashes
  let cleanPath = path.replace(/\\/g, '/');
  
  // If path starts with uploads/, remove it to avoid double /uploads/uploads/
  if (cleanPath.startsWith('uploads/')) {
    cleanPath = cleanPath.substring(8);
  } else if (cleanPath.startsWith('/uploads/')) {
    cleanPath = cleanPath.substring(9);
  }
  
  const baseUrlTrimmed = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL;
  return `${baseUrlTrimmed}/uploads/${cleanPath}`;
};

// Specialized helper for welfare documents which have a dedicated backend route
export const getWelfareDocUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  
  const filename = path.split(/[\\/]/).pop();
  return `${API_URL}/welfare/pay-slip/${filename}`;
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Accept': 'application/json'
  },
});

// Request interceptor to automatically add the token to headers
api.interceptors.request.use(
  async (config) => {
    try {
      let token = await AsyncStorage.getItem('token');
      if (token) {
        token = token.trim(); // Ensure no hidden newlines or spaces
        config.headers.Authorization = `Bearer ${token}`;
        console.log("🔑 [API Request] Token being sent:", `Bearer ${token.substring(0, 10)}...`);
      } else {
        console.log("🔑 [API Request] No token found in AsyncStorage");
      }
    } catch (error) {
      console.error('Error fetching token from AsyncStorage', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle global errors (like 401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("⚠️ [API] 401 Unauthorized detected. Session may be expired.");
    }
    if (error.response && error.response.status === 404) {
      console.warn(`[API 404] Resource not found: ${error.config.url}`);
    }
    return Promise.reject(error);
  }
);

export default api;
