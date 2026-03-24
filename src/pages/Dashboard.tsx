import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button } from '../components/common';
import { formatCurrency } from '../lib/validation';
import { PROJECT_STATUS_LABELS } from '../types';
import { calculateProjectTotal } from '../lib/calculations';
import { Plus, Building2, FileText, TrendingUp, BarChart2, ArrowRight } from 'lucide-react';

const STATUS_STYLE: Record<string, { cls: string; dot: string }> = {
  planning:    { cls: 'badge-blue',  dot: '#3B82F6' },
  in_progress: { cls: 'badge-amber', dot: '#D97706' },
  completed:   { cls: 'badge-green', dot: '#16A34A' },
  on_hold:     { cls: 'badge-gray',  dot: '#9CA3AF' },
};

export const Dashboard = () => {
  const { projects, dashboardStats, getSpecSheetsForProject } = useApp();

  const recent = [...projects]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 10);

  const netPos = dashboardStats.netBalance >= 0;

  return (
    <Layout
      title="Dashboard"
      actions={
        <Link to="/projects/new">
          <Button size="sm">
            <Plus size={12} /> Nieuw project
          </Button>
        </Link>
      }
    >
      {/* KPI row */}
      <div className="kpi-row">
        <div className="kpi" style={{ '--kpi-color': '#4BA3C7' } as React.CSSProperties}>
          <div className="kpi-label">Projecten</div>
          <div className="kpi-val count">{dashboardStats.totalProjects}</div>
        </div>
        <div className="kpi" style={{ '--kpi-color': '#6366F1' } as React.CSSProperties}>
          <div className="kpi-label">Specificaties</div>
          <div className="kpi-val count">{dashboardStats.totalSpecSheets}</div>
        </div>
        <div className="kpi" style={{ '--kpi-color': '#16A34A' } as React.CSSProperties}>
          <div className="kpi-label">Totaal meerwerk</div>
          <div className="kpi-val">{formatCurrency(dashboardStats.totalMeerwerk)}</div>
        </div>
        <div className="kpi" style={{ '--kpi-color': netPos ? '#16A34A' : '#B91C1C' } as React.CSSProperties}>
          <div className="kpi-label">Netto saldo</div>
          <div className={`kpi-val ${netPos ? 'pos' : 'neg'}`}>
            {formatCurrency(dashboardStats.netBalance)}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 14 }}>
        {/* Projects table */}
        <div className="panel">
          <div className="panel-head">
            <span className="panel-head-title">
              <Building2 size={13} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
              Projectoverzicht
            </span>
            <Link to="/projects">
              <button className="btn btn-ghost btn-sm">
                Alle projecten <ArrowRight size={11} />
              </button>
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="empty-state">
              <Building2 size={36} />
              <div className="es-title">Geen projecten</div>
              <div className="es-desc">Maak het eerste project aan om te beginnen met meerwerk registratie.</div>
              <Link to="/projects/new"><Button size="sm">Project aanmaken</Button></Link>
            </div>
          ) : (
            <table className="dtable">
              <thead>
                <tr>
                  <th>Projectnummer</th>
                  <th>Naam</th>
                  <th>Klant</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Specs</th>
                  <th style={{ textAlign: 'right' }}>Netto saldo</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recent.map(project => {
                  const specs = getSpecSheetsForProject(project.id);
                  const totals = calculateProjectTotal(specs, project.id);
                  const st = STATUS_STYLE[project.status];
                  return (
                    <tr key={project.id}>
                      <td>
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {project.projectNummer}
                        </span>
                      </td>
                      <td>
                        <Link
                          to={`/projects/${project.id}`}
                          style={{ fontWeight: 600, color: 'var(--kw-blue-dark)' }}
                        >
                          {project.name}
                        </Link>
                      </td>
                      <td style={{ color: 'var(--text-2)' }}>{project.customer.name}</td>
                      <td>
                        <span className={`badge ${st.cls}`}>
                          <span className="badge-dot" style={{ background: st.dot }} />
                          {PROJECT_STATUS_LABELS[project.status]}
                        </span>
                      </td>
                      <td className="r mono" style={{ color: 'var(--text-muted)' }}>{specs.length}</td>
                      <td className={`r mono ${totals.netBalance >= 0 ? 'pos' : 'neg'}`}>
                        {formatCurrency(totals.netBalance)}
                      </td>
                      <td className="r">
                        <Link to={`/projects/${project.id}`}>
                          <button className="btn btn-ghost btn-sm">
                            <ArrowRight size={12} />
                          </button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Status breakdown */}
          <div className="panel">
            <div className="panel-head">
              <span className="panel-head-title">
                <BarChart2 size={13} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
                Status verdeling
              </span>
            </div>
            <div className="panel-body" style={{ padding: '12px 14px' }}>
              {(Object.keys(PROJECT_STATUS_LABELS) as Array<keyof typeof PROJECT_STATUS_LABELS>).map(s => {
                const count = dashboardStats.projectsByStatus[s];
                const pct = dashboardStats.totalProjects > 0 ? (count / dashboardStats.totalProjects) * 100 : 0;
                const dot = STATUS_STYLE[s].dot;
                return (
                  <div key={s} style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: dot, display: 'inline-block' }} />
                        {PROJECT_STATUS_LABELS[s]}
                      </span>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: dot }}>
                        {count}
                      </span>
                    </div>
                    <div style={{ height: 3, background: 'var(--border-subtle)', borderRadius: 2, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: dot, borderRadius: 2, transition: 'width 0.5s' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Financial summary */}
          <div className="panel">
            <div className="panel-head">
              <span className="panel-head-title">
                <TrendingUp size={13} style={{ display: 'inline', marginRight: 6, verticalAlign: 'middle' }} />
                Financieel totaal
              </span>
            </div>
            <div style={{ padding: '12px 14px' }}>
              <div className="info-row">
                <span className="info-key">Meerwerk</span>
                <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: 'var(--green)' }}>
                  {formatCurrency(dashboardStats.totalMeerwerk)}
                </span>
              </div>
              <div className="info-row">
                <span className="info-key">Minderwerk</span>
                <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: 'var(--red)' }}>
                  {formatCurrency(dashboardStats.totalMinderwerk)}
                </span>
              </div>
              <div className="info-row" style={{ borderTop: '2px solid var(--border)', paddingTop: 8, marginTop: 4 }}>
                <span className="info-key" style={{ fontWeight: 700 }}>Netto saldo</span>
                <span style={{
                  fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700,
                  color: netPos ? 'var(--green)' : 'var(--red)',
                }}>
                  {formatCurrency(dashboardStats.netBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* Quick actions */}
          <div className="panel">
            <div className="panel-head">
              <span className="panel-head-title">Snelle acties</span>
            </div>
            <div className="panel-body" style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Link to="/projects/new" style={{ display: 'block' }}>
                <Button variant="primary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  <Plus size={13} /> Nieuw project
                </Button>
              </Link>
              <Link to="/projects" style={{ display: 'block' }}>
                <Button variant="secondary" style={{ width: '100%', justifyContent: 'flex-start' }}>
                  <FileText size={13} /> Alle projecten
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
