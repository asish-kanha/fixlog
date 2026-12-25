import { apiRequest } from './client';

export async function addSolution(errorId, { cause, steps }) {
  const res = await apiRequest(`/errors/${errorId}/solutions`, {
    method: 'POST',
    body: JSON.stringify({ cause, steps }),
  });
  return res.data.solution;
}

export async function updateSolution(id, updates) {
  const res = await apiRequest(`/solutions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
  return res.data.solution;
}

export async function deleteSolution(id) {
  const res = await apiRequest(`/solutions/${id}`, {
    method: 'DELETE',
  });
  return res.data;
}

export async function voteOnSolution(id, worked) {
  const res = await apiRequest(`/solutions/${id}/vote`, {
    method: 'PUT',
    body: JSON.stringify({ worked }),
  });
  return res.data.solution;
}
