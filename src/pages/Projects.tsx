import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button } from '../components/common';
import { formatCurrency, formatDate } from '../lib/validation';
import { PROJECT_STATUS_LABELS, type ProjectStatus } from '../types';
import { calculateProjectTotal } from '../lib/calculations';
import { Plus, Search, Building2 } from 'lucide-react';

const STATUS_STYLE: Record<string, { cls: string; dot: string }> = {
  planning:    { cls: 'badge-blue',  dot: '#3B82F6' },
  in_progress: { cls: 'badge-amber', dot: '#D97706' },
  completed:   { cls: 'badge-green', dot: '#16A34A' },
  on_hold:     { cls: 'badge-gray',  dot: '#9CA3AF' },
};

export const Projects = () => {
  const { projects, getSpecSheetsForProject } = useApp();
  const navigate = useNavigate();
  const [status, setStatus] = useState<ProjectStatus | 'all'>('all');
  const [q, setQ] = useState('');

  const filtered = projects.filter(p => {
    const okStatus = status === 'all' || p.status === status;
    const okSearch = !q || [p.name, p.customer.name, p.projectNummer]
      .some(v => v.toLowerCase().includes(q.toLowerCase()));
    return okStatus && okSearch;
  });

  return (
    <Layout
      title="Projecten"
      breadcrumbs={[{ label: 'Projecten' }]}
      actions={
        <Link to="/projects/new">
          <Button size="sm"><Plus size={12} /> Nieuw project</Button>
        </Link>
      }
    >
      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-box">
          <Search size={13} />
          <input
            type="text"
            placeholder="Zoek project, klant, nummer..."
            value={q}
            onChange={e => setQ(e.target.value)}
          />
        </div>

        <button
          className={`fpill ${status === 'all' ? 'active' : ''}`}
          onClick={() => setStatus('all')}
        >
          Alle ({projects.length})
        </button>
        {(Object.keys(PROJECT_STATUS_LABELS) as ProjectStatus[]).map(s => (
          <button
            key={s}
            className={`fpill ${status === s ? 'active' : ''}`}
            onClick={() => setStatus(s)}
          >
            {PROJECT_STATUS_LABELS[s]} ({projects.filter(p => p.status === s).length})
          </button>
        ))}

        <span style={{ marginLeft: 'auto', fontSize: 11.5, color: 'var(--text-muted)' }}>
          {filtered.length} {filtered.length === 1 ? 'project' : 'projecten'}
        </span>
      </div>

      {/* Table */}
      <div className="panel">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Building2 size={36} />
            <div className="es-title">{q || status !== 'all' ? 'Geen resultaten' : 'Geen projecten'}</div>
            <div className="es-desc">
              {q || status !== 'all'
                ? 'Geen projecten gevonden met de huidige filters.'
                : 'Maak het eerste project aan om te starten.'}
            </div>
            {!q && status === 'all' && (
              <Link to="/projects/new"><Button size="sm">Project aanmaken</Button></Link>
            )}
          </div>
        ) : (
          <table className="dtable">
            <thead>
              <tr>
                <th>Projectnr.</th>
                <th>Projectnaam</th>
                <th>Opdrachtgever</th>
                <th>Locatie</th>
                <th>Status</th>
                <th>Startdatum</th>
                <th style={{ textAlign: 'right' }}>Spec.</th>
                <th style={{ textAlign: 'right' }}>Netto saldo</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => {
                const specs = getSpecSheetsForProject(p.id);
                const totals = calculateProjectTotal(specs, p.id);
                const st = STATUS_STYLE[p.status];
                return (
                  <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/projects/${p.id}`)}>
                    <td>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--text-muted)' }}>
                        {p.projectNummer}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--text)' }}>{p.name}</span>
                    </td>
                    <td style={{ color: 'var(--text-2)' }}>{p.customer.name}</td>
                    <td style={{ color: 'var(--text-2)' }}>{p.address.city}</td>
                    <td>
                      <span className={`badge ${st.cls}`}>
                        <span className="badge-dot" style={{ background: st.dot }} />
                        {PROJECT_STATUS_LABELS[p.status]}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--mono)', fontSize: 12 }}>
                      {formatDate(p.startDate)}
                    </td>
                    <td className="r mono" style={{ color: 'var(--text-muted)' }}>{specs.length}</td>
                    <td className={`r mono ${totals.netBalance >= 0 ? 'pos' : 'neg'}`}>
                      {formatCurrency(totals.netBalance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
};
