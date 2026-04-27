import type { PassFailDatum } from '../types';

type PassFailChartProps = {
  data: PassFailDatum[];
  title?: string;
};

const colors = ['#0f766e', '#dc2626', '#2563eb'];

function describeArc(
  centerX: number,
  centerY: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(centerX, centerY, radius, endAngle);
  const end = polarToCartesian(centerX, centerY, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

  return [
    `M ${centerX} ${centerY}`,
    `L ${start.x} ${start.y}`,
    `A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`,
    'Z',
  ].join(' ');
}

function polarToCartesian(
  centerX: number,
  centerY: number,
  radius: number,
  angleInDegrees: number,
) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180;
  return {
    x: centerX + radius * Math.cos(angleInRadians),
    y: centerY + radius * Math.sin(angleInRadians),
  };
}

export function PassFailChart({
  data,
  title = 'Tỷ lệ đạt / lỗi',
}: PassFailChartProps) {
  const total = data.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const hasData = total > 0;
  let currentAngle = 0;

  return (
    <section className="chart-panel">
      <h2>{title}</h2>
      {hasData ? (
        <div className="pie-chart">
          <svg viewBox="0 0 220 220" role="img" aria-label={title}>
            {data.map((item, index) => {
              const value = Math.max(0, item.value);
              const angle = (value / total) * 360;
              const startAngle = currentAngle;
              const endAngle = currentAngle + angle;
              currentAngle = endAngle;

              if (value <= 0) {
                return null;
              }

              return (
                <path
                  key={item.name}
                  d={describeArc(110, 110, 92, startAngle, endAngle)}
                  fill={colors[index % colors.length]}
                />
              );
            })}
            <circle cx="110" cy="110" r="54" fill="#ffffff" />
            <text x="110" y="106" textAnchor="middle" className="pie-chart__value">
              {Math.round(total)}%
            </text>
            <text x="110" y="128" textAnchor="middle" className="pie-chart__label">
              Tổng
            </text>
          </svg>
          <ul className="chart-legend">
            {data.map((item, index) => (
              <li key={item.name}>
                <span style={{ background: colors[index % colors.length] }} />
                {item.name}: {Number(item.value).toFixed(2)}%
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="empty-chart">Chưa có dữ liệu biểu đồ</div>
      )}
    </section>
  );
}
