import type { RiskArea } from '../types';

type RiskAreaListProps = {
  items: RiskArea[];
};

export function RiskAreaList({ items }: RiskAreaListProps) {
  return (
    <section className="list-panel">
      <h2>Khu vực rủi ro</h2>
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.module}>
              <strong>{item.module}</strong>
              <span>{item.reason}</span>
              <em>Rủi ro {item.riskScore}%</em>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-chart">Chưa phát hiện khu vực rủi ro</div>
      )}
    </section>
  );
}
