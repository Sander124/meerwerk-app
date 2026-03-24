import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Header, type Crumb } from './Header';

interface LayoutProps {
  children: ReactNode;
  title: string;
  breadcrumbs?: Crumb[];
  actions?: ReactNode;
}

export const Layout = ({ children, title, breadcrumbs, actions }: LayoutProps) => (
  <div className="shell">
    <Sidebar />
    <div className="shell-main">
      <Header title={title} breadcrumbs={breadcrumbs} actions={actions} />
      <div className="shell-content page-in">
        {children}
      </div>
    </div>
  </div>
);
