import { http } from './http';
import type { DashboardResponse } from '../types';

export async function getDashboard(projectId: string) {
  const { data } = await http.get<DashboardResponse>(`/dashboard/${projectId}`);
  return data;
}
