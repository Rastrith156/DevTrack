import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export async function getHealth() {
  const response = await api.get('/health');

  return response.data;
}

export async function getProjects() {
  const response = await api.get('/projects');

  return response.data;
}

export async function getProject(id) {
  const response = await api.get(`/projects/${id}`);

  return response.data;
}

export async function createProject(project) {
  const response = await api.post('/projects', project);

  return response.data;
}

export async function updateProject(id, project) {
  const response = await api.put(`/projects/${id}`, project);

  return response.data;
}

export async function deleteProject(id) {
  const response = await api.delete(`/projects/${id}`);

  return response.data;
}

export function getApiErrorMessage(error) {
  return error.response?.data?.message || error.message || 'Something went wrong.';
}
