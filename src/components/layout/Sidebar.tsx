import { NavLink, useParams } from 'react-router-dom';
import { LayoutDashboard, FolderOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Sidebar = () => {
  const params = useParams<{ id?: string; projectId?: string }>();
  const { getProject } = useApp();

  const currentProjectId = params.id || params.projectId;
  const currentProject = currentProjectId ? getProject(currentProjectId) : undefined;

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="8" width="4" height="7" fill="white" rx="0.5"/>
            <rect x="6" y="5" width="4" height="10" fill="white" rx="0.5"/>
            <rect x="11" y="2" width="4" height="13" fill="white" rx="0.5"/>
          </svg>
        </div>
        <div>
          <div className="sidebar-logo-name">Kwakman Groep</div>
          <div className="sidebar-logo-tagline">Meerwerk Beheer</div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <div className="nav-group-label">Navigatie</div>

        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <LayoutDashboard size={14} />
          Dashboard
        </NavLink>

        <NavLink
          to="/projects"
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <FolderOpen size={14} />
          Projecten
        </NavLink>
      </nav>

      {/* Active project context */}
      {currentProject && (
        <div className="sidebar-context">
          <div className="ctx-label">Actief project</div>
          <div className="ctx-name">{currentProject.name}</div>
          <div className="ctx-nr">{currentProject.projectNummer}</div>
        </div>
      )}

      <div className="sidebar-footer">
        v1.0 · lokale opslag
      </div>
    </aside>
  );
};
