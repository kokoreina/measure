import { http } from './http';
import type { MetricsResponse } from './metricsApi';

export type UploadKind =
  | 'test-cases'
  | 'test-executions'
  | 'bugs'
  | 'code-coverage';

export type UploadResponse = {
  success: boolean;
  message: string;
  data: {
    dataType: string;
    totalRows: number;
    importedRows: number;
    warnings: string[];
    uploadStats?: {
      total: number;
      passed: number;
      failed: number;
      passRate: number;
      failRate: number;
      averageExecutionTime: number;
    };
    metrics?: MetricsResponse;
  };
};

export async function uploadCsv(
  projectId: string,
  uploadKind: UploadKind,
  file: File,
) {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await http.post<UploadResponse>(
    `/uploads/${projectId}/${uploadKind}`,
    formData,
  );
  return data;
}
