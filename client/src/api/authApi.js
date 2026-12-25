import { apiRequest } from './client';

export async function registerUser({ name, email, password }) {
  const res = await apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  return res.data;
}

export async function loginUser({ email, password }) {
  const res = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return res.data;
}

export async function getCurrentUser() {
  const res = await apiRequest('/auth/me');
  return res.data.user;
}
