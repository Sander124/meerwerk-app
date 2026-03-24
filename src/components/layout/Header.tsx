import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface Crumb { label: string; to?: string; }

interface HeaderProps {
  title: string;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
}

export const Header = ({ title, breadcrumbs, actions }: HeaderProps) => (
  <header className="topbar">
    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav className="topbar-breadcrumb">
          {breadcrumbs.map((c, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
              {i > 0 && <span className="topbar-breadcrumb-sep">/</span>}
              {c.to
                ? <Link to={c.to}>{c.label}</Link>
                : <span style={{ color: 'var(--text-muted)' }}>{c.label}</span>
              }
            </span>
          ))}
        </nav>
      )}
      <span className="topbar-title">{title}</span>
    </div>
    {actions && <div className="topbar-actions">{actions}</div>}
  </header>
);
