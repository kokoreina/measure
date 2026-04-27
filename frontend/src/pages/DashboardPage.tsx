import { useState } from 'react';
import { getApiErrorMessage } from '../api/http';
import { uploadCsv } from '../api/uploadApi';
import { MetricCard } from '../components/MetricCard';
import { UploadBox } from '../components/UploadBox';
import { useProjects } from '../projects/useProjects';

type TestCaseStats = {
  total: number;
  passed: number;
  failed: number;
  passRate: number;
  failRate: number;
  averageExecutionTime: number;
};

const emptyStats: TestCaseStats = {
  total: 0,
  passed: 0,
  failed: 0,
  passRate: 0,
  failRate: 0,
  averageExecutionTime: 0,
};

export function DashboardPage() {
  const { selectedProjectId, isLoadingProjects } = useProjects();
  const [stats, setStats] = useState<TestCaseStats>(emptyStats);
  const [message, setMessage] = useState('Tải file test case CSV để xem thống kê.');
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  async function handleUpload(file: File) {
    if (!selectedProjectId) {
      setError(
        isLoadingProjects
          ? 'Hệ thống đang chuẩn bị dự án, vui lòng thử lại sau vài giây.'
          : 'Chưa có dự án để lưu dữ liệu.',
      );
      return { canViewStats: false };
    }

    setError(null);
    setWarnings([]);

    try {
      const response = await uploadCsv(selectedProjectId, 'test-cases', file);
      const nextStats = response.data.uploadStats;

      if (!nextStats || response.data.importedRows <= 0) {
        setStats(emptyStats);
        setMessage('Không có dòng hợp lệ nào được nhập.');
        setError('Upload file không đúng yêu cầu.');
        setWarnings(response.data.warnings);
        return { canViewStats: false };
      }

      setStats(nextStats);
      setMessage(
        `Đã nhập ${response.data.importedRows}/${response.data.totalRows} test case từ file vừa tải lên.`,
      );
      setWarnings(response.data.warnings);
      return { canViewStats: true };
    } catch (apiError) {
      setError(getApiErrorMessage(apiError));
      throw apiError;
    }
  }

  return (
    <div className="page-stack">
      <section className="page-header">
        <p className="eyebrow">Tổng quan</p>
        <h1>Thống kê test case</h1>
        <p>Upload file CSV có các cột TestCaseID, Module, Status, ExecutionTime.</p>
      </section>

      <UploadBox
        title="Test case"
        uploadType="Test case CSV"
        onUpload={handleUpload}
      />

      <p className="alert alert--success">{message}</p>
      {error ? <p className="alert alert--error">{error}</p> : null}
      {warnings.length ? (
        <section className="alert alert--warning">
          <strong>Cảnh báo khi nhập dữ liệu</strong>
          <ul>
            {warnings.map((warning) => (
              <li key={warning}>{warning}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="metric-grid">
        <MetricCard title="Tổng test case" value={stats.total} />
        <MetricCard title="Pass" value={stats.passed} />
        <MetricCard title="Fail" value={stats.failed} />
        <MetricCard title="Tỷ lệ pass" value={stats.passRate} suffix="%" />
        <MetricCard title="Tỷ lệ fail" value={stats.failRate} suffix="%" />
        <MetricCard
          title="Thời gian trung bình"
          value={stats.averageExecutionTime}
          suffix="s"
        />
      </section>
    </div>
  );
}
