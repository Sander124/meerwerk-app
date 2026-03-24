import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Modal } from '../components/common';
import { formatCurrency, formatDate } from '../lib/validation';
import { exportProjectToJSON, downloadJSON, generateFilename } from '../lib/storage';
import { PROJECT_STATUS_LABELS } from '../types';
import { calculateProjectTotal } from '../lib/calculations';
import type { SpecSheet, AkkoordStatus } from '../types';
import { Plus, Download, Pencil, Trash2, FileText, ChevronRight } from 'lucide-react';

const STATUS_STYLE: Record<string, { cls: string; dot: string }> = {
  planning:    { cls: 'badge-blue',  dot: '#3B82F6' },
  in_progress: { cls: 'badge-amber', dot: '#D97706' },
  completed:   { cls: 'badge-green', dot: '#16A34A' },
  on_hold:     { cls: 'badge-gray',  dot: '#9CA3AF' },
};

const DISC_COLOR: Record<string, string> = {
  Brandpreventie: '#DC2626',
  Schilderwerk:   '#7C3AED',
  Stucwerk:       '#D97706',
  Tegelwerk:      '#0891B2',
  Timmerwerk:     '#059669',
};

// Akkoord status badge styling
const AKKOORD_STYLE: Record<AkkoordStatus, { bg: string; color: string; border: string }> = {
  JA:  { bg: '#DCFCE7', color: '#166534', border: '#86EFAC' },
  NTB: { bg: '#FEF3C7', color: '#78400A', border: '#FCD34D' },
  NEE: { bg: '#FEE2E2', color: '#991B1B', border: '#FCA5A5' },
};

const AkkoordBadge = ({ status }: { status: AkkoordStatus | undefined }) => {
  const s = status ?? 'NTB';
  const st = AKKOORD_STYLE[s];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 7px', borderRadius: 'var(--r-sm)',
      background: st.bg, border: `1px solid ${st.border}`,
      fontSize: 11, fontWeight: 700, color: st.color,
      letterSpacing: '0.03em',
    }}>
      {s}
    </span>
  );
};

export const ProjectView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getProject, getSpecSheetsForProject, deleteSpecSheet } = useApp();

  const project = id ? getProject(id) : undefined;
  const specs   = id ? getSpecSheetsForProject(id) : [];
  const totals  = id ? calculateProjectTotal(specs, id) : { meerwerk: 0, minderwerk: 0, netBalance: 0 };

  const [toDelete, setToDelete] = useState<SpecSheet | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (!project || !id) {
    return (
      <Layout title="Project" breadcrumbs={[{ label: 'Projecten', to: '/projects' }]}>
        <div className="empty-state">
          <div className="es-title">Project niet gevonden</div>
          <Link to="/projects"><Button variant="secondary" size="sm">Terug naar projecten</Button></Link>
        </div>
      </Layout>
    );
  }

  const st = STATUS_STYLE[project.status];

  const handleExport = () => {
    const json = exportProjectToJSON(project, specs);
    downloadJSON(json, generateFilename(`project_${project.name.replace(/\s+/g, '_')}`));
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try { await deleteSpecSheet(toDelete.id); setToDelete(null); }
    finally { setDeleting(false); }
  };

  return (
    <Layout
      title={project.name}
      breadcrumbs={[
        { label: 'Projecten', to: '/projects' },
        { label: project.name },
      ]}
      actions={
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" size="sm" onClick={handleExport}>
            <Download size={12} /> Exporteren
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate(`/projects/${id}/edit`)}>
            <Pencil size={12} /> Bewerken
          </Button>
        </div>
      }
    >
      {/* Project meta row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {/* Project info */}
        <div className="panel">
          <div className="panel-head"><span className="panel-head-title">Projectinformatie</span></div>
          <div style={{ padding: '8px 14px' }} className="info-dl">
            <div className="info-row">
              <span className="info-key">Projectnr.</span>
              <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{project.projectNummer}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Status</span>
              <span className={`badge ${st.cls}`}>
                <span className="badge-dot" style={{ background: st.dot }} />
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>
            <div className="info-row">
              <span className="info-key">Startdatum</span>
              <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{formatDate(project.startDate)}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Einddatum</span>
              <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{project.endDate ? formatDate(project.endDate) : '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Specificaties</span>
              <span className="info-val" style={{ fontFamily: 'var(--mono)', fontWeight: 600 }}>{specs.length}</span>
            </div>
          </div>
        </div>

        {/* Opdrachtgever */}
        <div className="panel">
          <div className="panel-head"><span className="panel-head-title">Opdrachtgever</span></div>
          <div style={{ padding: '8px 14px' }} className="info-dl">
            <div className="info-row">
              <span className="info-key">Naam</span>
              <span className="info-val" style={{ fontWeight: 600 }}>{project.customer.name}</span>
            </div>
            {project.customer.email && (
              <div className="info-row">
                <span className="info-key">E-mail</span>
                <span className="info-val">{project.customer.email}</span>
              </div>
            )}
            {project.customer.phone && (
              <div className="info-row">
                <span className="info-key">Telefoon</span>
                <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{project.customer.phone}</span>
              </div>
            )}
            <div className="info-row">
              <span className="info-key">Adres</span>
              <span className="info-val">
                {project.address.street}<br />
                <span style={{ color: 'var(--text-muted)' }}>{project.address.postalCode} {project.address.city}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Financieel */}
        <div className="panel">
          <div className="panel-head"><span className="panel-head-title">Financieel overzicht</span></div>
          <div style={{ padding: '8px 14px' }}>
            <div className="info-row">
              <span className="info-key">Meerwerk</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>
                {formatCurrency(totals.meerwerk)}
              </span>
            </div>
            <div className="info-row">
              <span className="info-key">Minderwerk</span>
              <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 600, color: 'var(--red)' }}>
                {formatCurrency(totals.minderwerk)}
              </span>
            </div>
            <div className="info-row" style={{ borderTop: '2px solid var(--border)', marginTop: 6, paddingTop: 10 }}>
              <span className="info-key" style={{ fontWeight: 700, fontSize: 12 }}>Netto saldo</span>
              <span style={{
                fontFamily: 'var(--mono)', fontSize: 16, fontWeight: 700,
                color: totals.netBalance >= 0 ? 'var(--green)' : 'var(--red)',
              }}>
                {formatCurrency(totals.netBalance)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Spec sheets table */}
      <div className="panel">
        <div className="panel-head">
          <span className="panel-head-title">
            <FileText size={13} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />
            Specificatiebladen
            <span style={{ marginLeft: 8, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
              {specs.length}
            </span>
          </span>
          <Link to={`/projects/${id}/specsheets/new`}>
            <Button size="sm"><Plus size={12} /> Nieuw specificatieblad</Button>
          </Link>
        </div>

        {specs.length === 0 ? (
          <div className="empty-state">
            <FileText size={32} />
            <div className="es-title">Geen specificatiebladen</div>
            <div className="es-desc">Maak het eerste specificatieblad aan voor dit project.</div>
            <Link to={`/projects/${id}/specsheets/new`}>
              <Button size="sm">Specificatieblad aanmaken</Button>
            </Link>
          </div>
        ) : (
          <table className="dtable">
            <thead>
              <tr>
                <th style={{ width: 36 }}>#</th>
                <th>Omschrijving</th>
                <th>Bouwdeel</th>
                <th>Discipline</th>
                <th>Akkoord</th>
                <th>Datum</th>
                <th style={{ textAlign: 'right' }}>Regels</th>
                <th style={{ textAlign: 'right' }}>Omzet</th>
                <th style={{ textAlign: 'right' }}>Inkoopkosten</th>
                <th style={{ textAlign: 'right' }}>Totale kosten</th>
                <th style={{ textAlign: 'right' }}>Winst</th>
                <th style={{ width: 36 }}></th>
              </tr>
            </thead>
            <tbody>
              {specs.map(sheet => {
                const dc = DISC_COLOR[sheet.header.discipline] || '#6B7280';
                // akBedrag may not exist on old records — fall back to 0
                const akBedrag    = (sheet.totals as any).akBedrag ?? 0;
                const totaleKosten = sheet.totals.kosten + akBedrag;

                return (
                  <tr key={sheet.id}>
                    <td>
                      <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', background: '#F2F4F7', padding: '1px 5px', borderRadius: 3 }}>
                        {sheet.header.specSheetNumber}
                      </span>
                    </td>
                    <td>
                      <Link to={`/projects/${id}/specsheets/${sheet.id}`} style={{ fontWeight: 600, color: 'var(--kw-blue-dark)', display: 'flex', alignItems: 'center', gap: 3 }}>
                        {sheet.header.omschrijving}
                        <ChevronRight size={11} style={{ color: 'var(--text-faint)' }} />
                      </Link>
                    </td>
                    <td style={{ color: 'var(--text-2)' }}>{sheet.header.bouwdeel || '—'}</td>
                    <td>
                      <span className="badge" style={{ background: `${dc}18`, color: dc }}>
                        {sheet.header.discipline}
                      </span>
                    </td>
                    <td>
                      <AkkoordBadge status={sheet.header.akkoordStatus} />
                    </td>
                    <td style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--text-muted)' }}>
                      {sheet.header.datum ? formatDate(sheet.header.datum) : '—'}
                    </td>
                    <td className="r mono" style={{ color: 'var(--text-muted)' }}>{sheet.workItems.length}</td>
                    <td className="r mono" style={{ color: 'var(--text-2)' }}>
                      {formatCurrency(sheet.totals.omzet)}
                    </td>
                    {/* Inkoopkosten = kosten excl. AK */}
                    <td className="r mono" style={{ color: 'var(--text-2)' }}>
                      {formatCurrency(sheet.totals.kosten)}
                    </td>
                    {/* Totale kosten = inkoopkosten + AK */}
                    <td className="r mono" style={{ color: 'var(--text-2)', fontWeight: 600 }}>
                      {formatCurrency(totaleKosten)}
                    </td>
                    <td className={`r mono ${sheet.totals.winst >= 0 ? 'pos' : 'neg'}`}>
                      {formatCurrency(sheet.totals.winst)}
                    </td>
                    <td className="r">
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--text-faint)' }}
                        onClick={e => { e.stopPropagation(); setToDelete(sheet); }}
                        onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                        onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            {/* Totaal row */}
            {specs.length > 1 && (() => {
              const sumOmzet     = specs.reduce((s, sh) => s + sh.totals.omzet, 0);
              const sumInkoop    = specs.reduce((s, sh) => s + sh.totals.kosten, 0);
              const sumTotaal    = specs.reduce((s, sh) => s + ((sh.totals as any).akBedrag ? sh.totals.kosten + (sh.totals as any).akBedrag : sh.totals.kostenTotaal), 0);
              const sumWinst     = specs.reduce((s, sh) => s + sh.totals.winst, 0);
              return (
                <tfoot>
                  <tr style={{ background: '#F7F9FC', borderTop: '2px solid var(--border)' }}>
                    <td colSpan={7} style={{ padding: '8px 14px', fontWeight: 700, fontSize: 12, color: 'var(--text-2)' }}>
                      Totaal ({specs.length} specificaties)
                    </td>
                    <td className="r mono" style={{ fontWeight: 700 }}>{formatCurrency(sumOmzet)}</td>
                    <td className="r mono" style={{ fontWeight: 700 }}>{formatCurrency(sumInkoop)}</td>
                    <td className="r mono" style={{ fontWeight: 700 }}>{formatCurrency(sumTotaal)}</td>
                    <td className={`r mono ${sumWinst >= 0 ? 'pos' : 'neg'}`} style={{ fontWeight: 700 }}>
                      {formatCurrency(sumWinst)}
                    </td>
                    <td></td>
                  </tr>
                </tfoot>
              );
            })()}
          </table>
        )}
      </div>

      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Specificatieblad verwijderen" size="sm">
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
          Weet u zeker dat u <strong>"{toDelete?.header.omschrijving}"</strong> wilt verwijderen?
          Dit kan niet ongedaan worden gemaakt.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button variant="secondary" onClick={() => setToDelete(null)}>Annuleren</Button>
          <Button variant="danger" onClick={confirmDelete} isLoading={deleting}>Verwijderen</Button>
        </div>
      </Modal>
    </Layout>
  );
};
