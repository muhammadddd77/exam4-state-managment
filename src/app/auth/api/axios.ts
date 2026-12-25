import axios from 'axios';

const url = 'http://localhost:3000/api/v1';

export const api = axios.create({ baseURL: url });

export function saveTokens(tokens: { access_token: string; refresh_token: string }) {
  localStorage.setItem('access_token', tokens.access_token);
  localStorage.setItem('refresh_token', tokens.refresh_token);
}

export function clearTokens() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
}

export function errorCode(error: unknown) {
  if (axios.isAxiosError(error)) return error.response?.data?.error?.code;
}

export function errorText(error: unknown, code = '', text = '') {
  if (!axios.isAxiosError(error) || !error.response) return 'Сервер не отвечает';
  if (errorCode(error) === code) return text;
  return 'Ошибка. Исправьте свою ошибку.';
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<void> | null = null;

async function refreshTokens() {
  try {
    const refresh_token = localStorage.getItem('refresh_token');
    const res = await axios.post(url + '/auth/refresh', { refresh_token });
    saveTokens(res.data);
  } finally {
    refreshing = null;
  }
}

api.interceptors.response.use(null, async (error) => {
  const refresh_token = localStorage.getItem('refresh_token');
  if (error.response?.status !== 401 || !refresh_token) throw error;

  if (!refreshing) refreshing = refreshTokens();
  await refreshing;

  const token = localStorage.getItem('access_token');
  error.config.headers.Authorization = `Bearer ${token}`;
  return axios(error.config);
});
