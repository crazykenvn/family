import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:4000'
});

const refreshClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:4000'
});

const AUTH_KEY = 'family_tree_auth';
export const AUTH_EVENT = 'auth:changed';
const LOGIN_PATH = '/login';

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

export const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

const notifyAuthChange = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
};

export const storeAuth = ({ access_token, refresh_token, user } = {}) => {
  const payload = {
    access_token: access_token || null,
    refresh_token: refresh_token || null,
    user: user || null
  };
  localStorage.setItem(AUTH_KEY, JSON.stringify(payload));
  setAuthToken(payload.access_token);
  notifyAuthChange();
  return payload;
};

export const clearStoredAuth = () => {
  localStorage.removeItem(AUTH_KEY);
  setAuthToken(null);
  notifyAuthChange();
};

export const initAuthFromStorage = () => {
  const stored = getStoredAuth();
  if (stored?.access_token) {
    setAuthToken(stored.access_token);
  }
  return stored;
};

export const getErrorMessage = (err) => {
  if (!err) return 'Something went wrong';
  const apiError = err.response?.data?.error;
  if (apiError?.message) return apiError.message;
  if (err.response?.data?.message) return err.response.data.message;
  return err.message || 'Something went wrong';
};

let refreshPromise = null;

const redirectToLogin = () => {
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.pathname !== LOGIN_PATH) {
      window.location.assign(LOGIN_PATH);
    }
  }
};

const refreshAccessToken = () => {
  if (refreshPromise) return refreshPromise;
  const stored = getStoredAuth();
  const refreshToken = stored?.refresh_token;
  if (!refreshToken) {
    clearStoredAuth();
    redirectToLogin();
    return Promise.reject(new Error('Missing refresh token'));
  }

  refreshPromise = refreshClient
    .post('/auth/refresh', { refresh_token: refreshToken })
    .then((res) => {
      storeAuth(res.data);
      return res.data?.access_token;
    })
    .catch((err) => {
      clearStoredAuth();
      redirectToLogin();
      throw err;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    if (!originalRequest || status !== 401) {
      return Promise.reject(error);
    }

  if (originalRequest._retry) {
    return Promise.reject(error);
  }

  const stored = getStoredAuth();
  if (!stored?.refresh_token) {
    clearStoredAuth();
    redirectToLogin();
    return Promise.reject(error);
  }

    originalRequest._retry = true;

    try {
      const newAccessToken = await refreshAccessToken();
      if (newAccessToken) {
        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${newAccessToken}`
        };
      }
      return api(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);

export default api;
