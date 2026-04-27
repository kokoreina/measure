import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/http';
import { uploadCsv, type UploadKind } from '../api/uploadApi';
import { UploadBox } from '../components/UploadBox';
import { useProjects } from '../projects/useProjects';

const uploadItems: Array<{
  title: string;
  uploadType: string;
  uploadKind: UploadKind;
}> = [
  {
    title: 'Test case',
    uploadType: 'Test case',
    uploadKind: 'test-cases',
  },
  {
    title: 'Test execution',
    uploadType: 'Test execution',
    uploadKind: 'test-executions',
  },
  { title: 'Bug', uploadType: 'Bug', uploadKind: 'bugs' },
  {
    title: 'Coverage',
    uploadType: 'Coverage',
    uploadKind: 'code-coverage',
  },
];

export function UploadDataPage() {
  const navigate = useNavigate();
  const { selectedProjectId, isLoadingProjects } = useProjects();
  const [success, setSuccess] = useState(
    'Chưa có tệp nào được tải lên trong phiên này.',
  );
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  async function handleUpload(uploadKind: UploadKind, file: File) {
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
      const response = await uploadCsv(selectedProjectId, uploadKind, file);
      if (response.data.importedRows <= 0) {
        setSuccess('Đã nhận tệp CSV nhưng chưa có dòng nào được nhập.');
        setError('Upload file không đúng yêu cầu.');
        setWarnings(response.data.warnings);
        return { canViewStats: false };
      }

      setSuccess(
        `${response.message}: đã nhập ${response.data.importedRows}/${response.data.totalRows} dòng`,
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
        <p className="eyebrow">Nhập CSV</p>
        <h1>Tải lên dữ liệu kiểm thử</h1>
        <p>Mỗi tệp CSV có nút gửi riêng. Sau khi gửi thành công, bấm Xem thống kê để mở dashboard.</p>
      </section>
      <p className="alert alert--success">{success}</p>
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
      <div className="upload-grid">
        {uploadItems.map((item) => (
          <UploadBox
            key={item.uploadKind}
            title={item.title}
            uploadType={item.uploadType}
            onUpload={(file) => handleUpload(item.uploadKind, file)}
            onViewStats={() => navigate('/dashboard')}
          />
        ))}
      </div>
    </div>
  );
}
