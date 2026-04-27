import { http } from './http';
import type { MetricSnapshot } from '../types';

export type MetricsResponse = MetricSnapshot & {
  calculatedAt: string | null;
};

export async function getLatestMetrics(projectId: string) {
  const { data } = await http.get<MetricsResponse>(`/metrics/${projectId}/latest`);
  return data;
}

export async function calculateMetrics(projectId: string) {
  const { data } = await http.post<MetricsResponse>(
    `/metrics/${projectId}/calculate`,
  );
  return data;
}
