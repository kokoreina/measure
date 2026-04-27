import { useRef, useState } from 'react';

type UploadResult = {
  canViewStats: boolean;
};

type UploadBoxProps = {
  title: string;
  uploadType: string;
  onUpload: (file: File) => Promise<UploadResult>;
  onViewStats?: () => void;
};

export function UploadBox({
  title,
  uploadType,
  onUpload,
  onViewStats,
}: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'done'>('idle');
  const [canViewStats, setCanViewStats] = useState(false);

  function handleFile(nextFile: File | undefined) {
    if (!nextFile) {
      return;
    }

    setFile(nextFile);
    setStatus('idle');
    setCanViewStats(false);
  }

  async function handleSubmit() {
    if (!file) {
      return;
    }

    setStatus('uploading');
    setCanViewStats(false);
    try {
      const result = await onUpload(file);
      setCanViewStats(result.canViewStats);
      setStatus(result.canViewStats ? 'done' : 'idle');
    } catch {
      setStatus('idle');
    }
  }

  return (
    <section className="upload-box">
      <div>
        <p className="upload-box__type">{uploadType}</p>
        <h2>{title}</h2>
        <p>{file?.name ?? 'Chưa chọn tệp nào'}</p>
      </div>
      <div className="upload-box__actions">
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        <button type="button" onClick={() => inputRef.current?.click()}>
          Chọn CSV
        </button>
        <button
          type="button"
          className="upload-box__submit"
          disabled={!file || status === 'uploading'}
          onClick={() => void handleSubmit()}
        >
          {status === 'uploading' ? 'Đang gửi...' : 'Gửi'}
        </button>
        {canViewStats && onViewStats ? (
          <button
            type="button"
            className="upload-box__stats"
            onClick={onViewStats}
          >
            Xem thống kê
          </button>
        ) : null}
        <span className={`upload-box__status upload-box__status--${status}`}>
          {status === 'uploading'
            ? 'Đang gửi'
            : status === 'done'
              ? 'Đã nhận'
              : 'Chờ'}
        </span>
      </div>
    </section>
  );
}
