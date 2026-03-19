import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { formatCurrency } from '../lib/validation';
import { PROJECT_STATUS_LABELS, PROJECT_STATUS_COLORS } from '../types';
import { calculateProjectTotal } from '../lib/calculations';
import { Link } from 'react-router-dom';
import { Building2, FileText, Plus, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';

export const Dashboard = () => {
  const { projects, dashboardStats, getSpecSheetsForProject } = useApp();

  return (
    <Layout title="Dashboard">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {/* Total Projects */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-200/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Projecten</p>
                <p className="text-3xl font-bold tracking-tight tabular-nums">{dashboardStats.totalProjects}</p>
              </div>
              <Building2 className="w-6 h-6 text-muted-foreground" />
            </div>
          </div>

          {/* Total Spec Sheets */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-200/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Specificaties</p>
                <p className="text-3xl font-bold tracking-tight tabular-nums">{dashboardStats.totalSpecSheets}</p>
              </div>
              <FileText className="w-6 h-6 text-muted-foreground" />
            </div>
          </div>

          {/* Total Meerwerk */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-200/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Meerwerk</p>
                <p className="text-3xl font-bold tracking-tight tabular-nums text-emerald-600">{formatCurrency(dashboardStats.totalMeerwerk)}</p>
              </div>
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
          </div>

          {/* Total Minderwerk */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-200/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Minderwerk</p>
                <p className="text-3xl font-bold tracking-tight tabular-nums text-red-600">{formatCurrency(dashboardStats.totalMinderwerk)}</p>
              </div>
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>

          {/* Net Balance */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-200/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-1">Netto Saldo</p>
                <p className={`text-3xl font-bold tracking-tight tabular-nums ${dashboardStats.netBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {formatCurrency(dashboardStats.netBalance)}
                </p>
              </div>
              <BarChart3 className={`w-6 h-6 ${dashboardStats.netBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`} />
            </div>
          </div>
        </div>

        {/* Projects by Status */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-zinc-200/50">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 mb-6">Project Status</h2>
          <div className="flex flex-wrap gap-4">
            {(Object.keys(PROJECT_STATUS_LABELS) as Array<keyof typeof PROJECT_STATUS_LABELS>).map(status => (
              <div key={status} className="text-center">
                <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${PROJECT_STATUS_COLORS[status]} mb-2`}>
                  {PROJECT_STATUS_LABELS[status]}
                </span>
                <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">
                  {dashboardStats.projectsByStatus[status]}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Projects List */}
        <div className="bg-white rounded-xl shadow-sm border border-zinc-200/50">
          <div className="px-6 py-4 border-b border-zinc-200/50">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900">Projecten</h2>
          </div>

          {projects.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-slate-600 mb-6">Geen projecten gevonden</p>
              <Link
                to="/projects/new"
                className="inline-flex items-center px-6 py-3 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors font-medium"
              >
                <Plus className="w-5 h-5 mr-2" />
                Nieuw Project
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {projects.map(project => {
                const specSheets = getSpecSheetsForProject(project.id);
                const projectTotal = calculateProjectTotal(specSheets, project.id);
                return (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="block px-6 py-5 hover:bg-zinc-50/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-slate-900 tracking-tight">{project.name} <span className="text-slate-500">({project.projectNummer})</span></h3>
                        <p className="text-sm text-muted-foreground">{project.customer.name} • {project.address.city}</p>
                        <p className="text-xs text-muted-foreground mt-1">{specSheets.length} specificatiebladen</p>
                      </div>
                      <div className="text-right">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${PROJECT_STATUS_COLORS[project.status]} mb-2`}>
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                        <p className="text-sm font-medium text-slate-900">
                          <span className={projectTotal.netBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                            {formatCurrency(projectTotal.netBalance)}
                          </span>
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
