type MetricCardProps = {
  title: string;
  value: number | string;
  suffix?: string;
  description?: string;
};

export function MetricCard({
  title,
  value,
  suffix,
  description,
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <p className="metric-card__label">{title}</p>
      <div className="metric-card__value">
        {value}
        {suffix ? <span>{suffix}</span> : null}
      </div>
      {description ? (
        <p className="metric-card__description">{description}</p>
      ) : null}
    </article>
  );
}
