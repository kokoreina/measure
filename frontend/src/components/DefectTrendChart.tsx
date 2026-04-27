import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DefectTrendDatum } from '../types';

type DefectTrendChartProps = {
  data: DefectTrendDatum[];
};

export function DefectTrendChart({ data }: DefectTrendChartProps) {
  const hasData = data.length > 0;

  return (
    <section className="chart-panel">
      <h2>Xu hướng lỗi</h2>
      {hasData ? (
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="defectDetectionPercentage"
              name="Phát hiện %"
              stroke="#0f766e"
              strokeWidth={3}
            />
            <Line
              type="monotone"
              dataKey="defectLeakageRate"
              name="Lọt lỗi %"
              stroke="#dc2626"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      ) : (
        <div className="empty-chart">Chưa có lịch sử lỗi</div>
      )}
    </section>
  );
}
