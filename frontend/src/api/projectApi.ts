import { http } from './http';

export type Project = {
  id: string;
  name: string;
  description?: string | null;
};

export async function getProjects() {
  const { data } = await http.get<Project[]>('/projects');
  return data;
}

export async function createProject(payload: {
  name: string;
  description?: string;
}) {
  const { data } = await http.post<Project>('/projects', payload);
  return data;
}
