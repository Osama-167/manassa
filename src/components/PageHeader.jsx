export default function PageHeader({ title, subtitle, actions }) {
  return <div className="page-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{actions && <div className="inline-actions">{actions}</div>}</div>;
}
