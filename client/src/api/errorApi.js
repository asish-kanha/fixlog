import { apiRequest } from './client';

export async function lookupError(rawText) {
  const res = await apiRequest('/errors/lookup', {
    method: 'POST',
    body: JSON.stringify({ rawText }),
  });
  return res.data;
}

export async function listErrors({ q = '', tag = '', page = 1, limit = 10 }) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (tag) params.set('tag', tag);
  params.set('page', String(page));
  params.set('limit', String(limit));

  const res = await apiRequest(`/errors?${params.toString()}`);
  return { errors: res.data, meta: res.meta };
}

export async function getTopErrors(limit = 10) {
  const res = await apiRequest(`/errors/top?limit=${limit}`);
  return res.data;
}

export async function getErrorById(id) {
  const res = await apiRequest(`/errors/${id}`);
  return res.data;
}

export async function createError({ title, rawText, tags }) {
  const res = await apiRequest('/errors', {
    method: 'POST',
    body: JSON.stringify({ title, rawText, tags }),
  });
  return res.data.errorEntry;
}

export async function updateError(id, updates) {
  const res = await apiRequest(`/errors/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return res.data.errorEntry;
}

export async function deleteError(id) {
  const res = await apiRequest(`/errors/${id}`, {
    method: 'DELETE',
  });
  return res.data;
}
