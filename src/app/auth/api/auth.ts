import type { LoginInput, PasswordInput, ProfileInput, RegisterInput } from '../schema';
import { api, clearTokens, saveTokens } from './axios';

export type User = {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
};

export async function login(data: LoginInput) {
  const res = await api.post('/auth/login', data);
  saveTokens(res.data);
}

export async function registerUser(data: RegisterInput) {
  const res = await api.post('/auth/register', data);
  saveTokens(res.data);
}

export async function logout() {
  const refresh_token = localStorage.getItem('refresh_token');
  try {
    await api.post('/auth/logout', { refresh_token });
  } catch {
    console.log('Сервер не ответил на выход');
  }
  clearTokens();
}

export async function getMe() {
  const res = await api.get('/auth/me');
  return res.data;
}

export async function updateMe(data: ProfileInput) {
  const res = await api.patch('/auth/me', {
    display_name: data.display_name,
    avatar_url: data.avatar_url || null,
  });
  return res.data;
}

export async function changePassword(data: PasswordInput) {
  await api.post('/auth/change-password', data);
}