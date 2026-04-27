import { StatusCard } from '../components/StatusCard';
import { apiBaseUrl } from '../api/http';

const setupItems = [
  {
    title: 'Giao diện',
    description: 'Đã khởi tạo React + Vite + TypeScript',
    detail:
      'Đã có định tuyến, tích hợp giao diện và cấu trúc dự án ban đầu.',
  },
  {
    title: 'Máy chủ',
    description: 'Đã khởi tạo dịch vụ NestJS',
    detail:
      'Đã có endpoint kiểm tra sức khỏe tối thiểu và có thể thêm module tính năng mà không cần đổi cấu trúc ứng dụng.',
  },
  {
    title: 'Cơ sở dữ liệu',
    description: 'Đã cấu hình Prisma cho PostgreSQL',
    detail:
      'Prisma schema và mẫu env đã sẵn sàng cho migration đầu tiên khi cơ sở dữ liệu local chạy.',
  },
];

export function SetupStatusPage() {
  return (
    <section className="setup-page">
      <div className="setup-page__hero">
        <p className="setup-page__eyebrow">Trạng thái hiện tại</p>
        <h2 className="setup-page__title">
          Dự án đã sẵn sàng để phát triển tính năng.
        </h2>
        <p className="setup-page__description">
          Màn hình này chỉ hiển thị trạng thái nền tảng: cấu hình môi trường,
          kết nối backend và cấu trúc ứng dụng ban đầu.
        </p>
        <div className="setup-page__endpoint">
          URL gốc máy chủ:{' '}
          <span className="setup-page__endpoint-value">{apiBaseUrl}</span>
        </div>
      </div>

      <div className="setup-page__grid">
        {setupItems.map((item) => (
          <StatusCard key={item.title} {...item} />
        ))}
      </div>
    </section>
  );
}
