import type { CoverageByModuleDatum, CoverageMetricDatum } from '../types';

type CoverageChartProps = {
  data: CoverageByModuleDatum[] | CoverageMetricDatum[];
  title: string;
  dataKey?: 'coverage' | 'value';
  nameKey?: 'module' | 'name';
  wide?: boolean;
};

export function CoverageChart({
  data,
  title,
  dataKey = 'coverage',
  nameKey = 'module',
  wide = false,
}: CoverageChartProps) {
  const chartData: Array<Record<string, string | number>> = data.map((item) => ({
    ...item,
  }));
  const hasData = chartData.some((item) => Number(item[dataKey]) > 0);

  return (
    <section className={wide ? 'chart-panel chart-panel--wide' : 'chart-panel'}>
      <h2>{title}</h2>
      {hasData ? (
        <div className="bar-chart" role="img" aria-label={title}>
          {chartData.map((item) => {
            const label = String(item[nameKey] ?? '');
            const value = Math.max(0, Math.min(100, Number(item[dataKey]) || 0));

            return (
              <div className="bar-chart__row" key={label}>
                <span className="bar-chart__label">{label}</span>
                <div className="bar-chart__track">
                  <span
                    className="bar-chart__bar"
                    style={{ width: `${value}%` }}
                  />
                </div>
                <strong>{value.toFixed(2)}%</strong>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-chart">Chưa có dữ liệu độ phủ</div>
      )}
    </section>
  );
}
