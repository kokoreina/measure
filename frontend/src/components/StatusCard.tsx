type StatusCardProps = {
  title: string;
  description: string;
  detail: string;
};

export function StatusCard({ title, description, detail }: StatusCardProps) {
  return (
    <article className="status-card">
      <p className="status-card__eyebrow">{title}</p>
      <h2 className="status-card__title">{description}</h2>
      <p className="status-card__detail">{detail}</p>
    </article>
  );
}
