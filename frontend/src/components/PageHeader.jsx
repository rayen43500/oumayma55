/**
 * En-tête de page — hiérarchie visuelle L1 (titre) + L2 (sous-titre) + action primaire à droite (Z-pattern).
 */
export default function PageHeader({ title, subtitle, action, children }) {
  return (
    <header className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
