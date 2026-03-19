import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FolderOpen } from 'lucide-react';

export const Sidebar = () => {
  const navItems = [
    {
      to: '/',
      label: 'Dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />
    },
    {
      to: '/projects',
      label: 'Projecten',
      icon: <FolderOpen className="w-5 h-5" />
    }
  ];

  return (
    <aside className="w-48 bg-white border-r border-zinc-200/50 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-zinc-200/50">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">Meerwerk</h1>
        <span className="text-sm text-muted-foreground ml-1">App</span>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1 flex-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium
              transition-colors
              ${isActive
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50/50'
              }
            `}
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};
