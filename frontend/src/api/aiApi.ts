import { http } from './http';
import type { AiAnalysisResponse } from '../types';

export async function runAiAnalysis(projectId: string) {
  const { data } = await http.post<AiAnalysisResponse>(
    `/ai-analysis/${projectId}/run`,
  );
  return data;
}

export async function getLatestAiAnalysis(projectId: string) {
  const { data } = await http.get<AiAnalysisResponse>(
    `/ai-analysis/${projectId}/latest`,
  );
  return data;
}
