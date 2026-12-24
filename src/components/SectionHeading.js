import { Link } from 'react-router-dom';

export default function SectionHeading({ title, to, linkText, children, level = 2 }) {
  const Tag = `h${level}`;
  return (
    <div className="ns-section-head">
      <div>
        <Tag className={level === 1 ? 'ns-page-title' : 'ns-section-title'}>{title}</Tag>
        {children && <p className="ns-muted mb-0 small">{children}</p>}
      </div>
      {to && <Link to={to} className="ns-more">{linkText} →</Link>}
    </div>
  );
}
