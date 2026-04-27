import type { SuggestedTestCase } from '../types';

type SuggestedTestCasesProps = {
  items: Array<string | SuggestedTestCase>;
};

function formatPriority(priority: string) {
  if (priority === 'HIGH') {
    return 'Cao';
  }
  if (priority === 'MEDIUM') {
    return 'Trung bình';
  }
  return 'Thấp';
}

export function SuggestedTestCases({ items }: SuggestedTestCasesProps) {
  return (
    <section className="list-panel">
      <h2>Ca kiểm thử gợi ý</h2>
      {items.length ? (
        <ul>
          {items.map((item) =>
            typeof item === 'string' ? (
              <li key={item}>{item}</li>
            ) : (
              <li key={`${item.moduleName}-${item.title}`}>
                <strong>{item.title}</strong>
                <span>
                  {item.moduleName} - {formatPriority(item.priority)}
                </span>
                <em>{item.reason}</em>
              </li>
            ),
          )}
        </ul>
      ) : (
        <div className="empty-chart">Chưa có ca kiểm thử gợi ý</div>
      )}
    </section>
  );
}
