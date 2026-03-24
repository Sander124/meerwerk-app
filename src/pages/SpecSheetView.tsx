import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button } from '../components/common';
import { formatCurrency, formatDate } from '../lib/validation';
import { Pencil, FileText } from 'lucide-react';
import type { AkkoordStatus } from '../types';

const DISC_COLOR: Record<string, string> = {
  Brandpreventie: '#DC2626',
  Schilderwerk:   '#7C3AED',
  Stucwerk:       '#D97706',
  Tegelwerk:      '#0891B2',
  Timmerwerk:     '#059669',
};

const AKKOORD_STYLE: Record<AkkoordStatus, { bg: string; color: string; border: string; label: string }> = {
  JA:  { bg: '#DCFCE7', color: '#166534', border: '#86EFAC', label: 'JA - Akkoord' },
  NTB: { bg: '#FEF3C7', color: '#78400A', border: '#FCD34D', label: 'NTB' },
  NEE: { bg: '#FEE2E2', color: '#991B1B', border: '#FCA5A5', label: 'NEE - Niet akkoord' },
};

export const SpecSheetView = () => {
  const navigate = useNavigate();
  const { projectId, sheetId } = useParams();
  const { getProject, getSpecSheet } = useApp();

  const project = projectId ? getProject(projectId) : undefined;
  const sheet   = sheetId   ? getSpecSheet(sheetId)  : undefined;

  if (!project || !sheet) {
    return (
      <Layout title="Specificatieblad">
        <div className="empty-state">
          <div className="es-title">Specificatieblad niet gevonden</div>
          <Button variant="secondary" size="sm" onClick={() => navigate(`/projects/${projectId}`)}>
            Terug naar project
          </Button>
        </div>
      </Layout>
    );
  }

  const { header, workItems, totals } = sheet;
  const dc = DISC_COLOR[header.discipline] || '#6B7280';

  // Backwards-compat: older records may not have akBedrag
  const akBedrag     = (totals as any).akBedrag ?? (totals.omzet - totals.kostenTotaal - totals.winst);
  // Totale kosten = inkoopkosten (excl. AK) + AK-opslag
  const totaleKosten  = totals.kosten + akBedrag;
  const winstPos      = totals.winst >= 0;

  const akkoordStatus: AkkoordStatus = header.akkoordStatus ?? 'NTB';
  const akSt = AKKOORD_STYLE[akkoordStatus];

  return (
    <Layout
      title={`${header.specSheetNumber}) ${header.omschrijving}`}
      breadcrumbs={[
        { label: 'Projecten',   to: '/projects' },
        { label: project.name,  to: `/projects/${projectId}` },
        { label: `Spec. ${header.specSheetNumber}` },
      ]}
      actions={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Akkoord status badge in header */}
          <div style={{
            padding: '4px 12px', borderRadius: 'var(--r-md)',
            background: akSt.bg, border: `1px solid ${akSt.border}`,
            fontSize: 12, fontWeight: 700, color: akSt.color,
          }}>
            {akSt.label}
          </div>
          <Link to={`/projects/${projectId}/specsheets/${sheetId}/edit`}>
            <Button size="sm" variant="secondary">
              <Pencil size={12} /> Bewerken
            </Button>
          </Link>
        </div>
      }
    >
      {/* ── Top row: meta + KPIs ──────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 300px', gap: 12, marginBottom: 14 }}>

        {/* Specificatie-info */}
        <div className="panel">
          <div className="panel-head"><span className="panel-head-title">Specificatie-informatie</span></div>
          <div style={{ padding: '8px 14px' }} className="info-dl">
            <div className="info-row">
              <span className="info-key">Projectnummer</span>
              <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600 }}>{header.projectNummer}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Specificatie #</span>
              <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{header.specSheetNumber}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Opdrachtgever</span>
              <span className="info-val">{header.opdrachtgever || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Bouwdeel</span>
              <span className="info-val">{header.bouwdeel || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Verdieping</span>
              <span className="info-val">{header.verdieping || '—'}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Discipline</span>
              <span className="badge" style={{ background: `${dc}18`, color: dc }}>{header.discipline}</span>
            </div>
            <div className="info-row">
              <span className="info-key">Akkoord</span>
              <span style={{
                display: 'inline-flex', alignItems: 'center',
                padding: '2px 8px', borderRadius: 'var(--r-sm)',
                background: akSt.bg, border: `1px solid ${akSt.border}`,
                fontSize: 11.5, fontWeight: 700, color: akSt.color,
              }}>
                {akSt.label}
              </span>
            </div>
            <div className="info-row">
              <span className="info-key">AK %</span>
              <span className="info-val" style={{ fontFamily: 'var(--mono)' }}>{header.ak}%</span>
            </div>
          </div>
        </div>

        {/* Datums */}
        <div className="panel">
          <div className="panel-head"><span className="panel-head-title">Datums</span></div>
          <div style={{ padding: '8px 14px' }} className="info-dl">
            {[
              { key: 'Datum',            val: header.datum },
              { key: 'Datum gemeld',     val: header.datumGemeld },
              { key: 'Datum uitvoering', val: header.datumUitvoering },
              { key: 'Datum verstrekt',  val: header.datumVerstrekt },
            ].map(({ key, val }) => (
              <div key={key} className="info-row">
                <span className="info-key">{key}</span>
                <span className="info-val" style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>
                  {val ? formatDate(val) : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Financial KPIs — stacked right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="kpi" style={{ '--kpi-color': '#4BA3C7' } as React.CSSProperties}>
            <div className="kpi-label">Omzet</div>
            <div className="kpi-val">{formatCurrency(totals.omzet)}</div>
          </div>
          <div className="kpi" style={{ '--kpi-color': '#6366F1' } as React.CSSProperties}>
            <div className="kpi-label">Inkoopkosten (excl. AK)</div>
            <div className="kpi-val" style={{ fontSize: 16 }}>{formatCurrency(totals.kosten)}</div>
            <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 3 }}>
              + AK {formatCurrency(akBedrag)} = <strong>{formatCurrency(totaleKosten)}</strong>
            </div>
          </div>
          <div className="kpi" style={{ '--kpi-color': winstPos ? '#15803D' : '#B91C1C' } as React.CSSProperties}>
            <div className="kpi-label">Winst {totals.winstPercentage > 0 && `(${totals.winstPercentage.toFixed(1)}%)`}</div>
            <div className={`kpi-val ${winstPos ? 'pos' : 'neg'}`}>{formatCurrency(totals.winst)}</div>
          </div>
        </div>
      </div>

      {/* ── Werkzaamheden tabel ────────────────────────── */}
      <div className="panel" style={{ marginBottom: 14 }}>
        <div className="panel-head">
          <span className="panel-head-title">
            <FileText size={13} style={{ display: 'inline', marginRight: 5, verticalAlign: 'middle' }} />
            Werkzaamheden
            <span style={{ marginLeft: 7, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
              {workItems.length}
            </span>
          </span>
        </div>

        {workItems.length === 0 ? (
          <div className="empty-state" style={{ padding: '32px' }}>
            <div className="es-desc">Geen werkzaamheden geregistreerd.</div>
          </div>
        ) : (
          <table className="dtable">
            <thead>
              <tr>
                <th>Item</th>
                <th>Omschrijving</th>
                <th>Opmerking</th>
                <th style={{ textAlign: 'right' }}>Aantal</th>
                <th>EHD</th>
                <th style={{ textAlign: 'right' }}>Verkoopprijs/ehd</th>
                <th style={{ textAlign: 'right' }}>Omzet</th>
                <th style={{ textAlign: 'right' }}>Inkoopprijs</th>
                <th style={{ textAlign: 'right' }}>AK %</th>
              </tr>
            </thead>
            <tbody>
              {workItems.map((item, i) => (
                <tr key={item.id}>
                  <td>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {item.item || `R${i + 1}`}
                    </span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{item.omschrijving || '—'}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{item.opmerking || '—'}</td>
                  <td className="r mono">{item.aantal}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{item.ehd}</td>
                  <td className="r mono">{formatCurrency(item.prijsPerEhd)}</td>
                  {/* Omzet = aantal × verkoopprijs */}
                  <td className="r mono" style={{ fontWeight: 600 }}>{formatCurrency(item.prijsTotaal)}</td>
                  {/* Inkoopprijs = aantal × som(categorieen) — should differ from omzet */}
                  <td className="r mono" style={{ color: 'var(--green)' }}>{formatCurrency(item.inkoopprijs)}</td>
                  <td className="r mono" style={{ color: 'var(--text-muted)' }}>{item.ak}%</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: '#FAFBFC', borderTop: '2px solid var(--border)' }}>
                <td colSpan={6} style={{ padding: '9px 14px', fontWeight: 700, fontSize: 12, color: 'var(--text-2)' }}>
                  Totaal
                </td>
                <td className="r mono" style={{ fontWeight: 700, padding: '9px 14px' }}>
                  {formatCurrency(totals.omzet)}
                </td>
                <td className="r mono" style={{ fontWeight: 700, padding: '9px 14px', color: 'var(--green)' }}>
                  {formatCurrency(totals.kosten)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* ── Inkoopkosten per categorie ─────────────────── */}
      <div className="panel">
        <div className="panel-head">
          <span className="panel-head-title">Inkoopkosten per categorie</span>
        </div>
        <table className="dtable">
          <thead>
            <tr>
              <th>Categorie</th>
              <th style={{ textAlign: 'right' }}>Bedrag</th>
              <th style={{ textAlign: 'right', width: 140 }}>% van inkoopkosten</th>
            </tr>
          </thead>
          <tbody>
            {([
              ['Materiaal MS W/P',          totals.materiaalMsWp],
              ['Arbeid MS W/P',             totals.arbeidMsWp],
              ['Afwerken MS',               totals.afwerkenMs],
              ['Materiaal Systeemplafonds', totals.materiaalSysteemplafonds],
              ['Arbeid Systeemplafonds',    totals.arbeidSysteemplafonds],
              ['Transport',                 totals.transport],
              ['Stucwerk',                  totals.stucwerk],
              ['Schilderwerk',              totals.schilderwerk],
              ['Tegelwerk',                 totals.tegelwerk],
              ['Brandpreventie',            totals.brandpreventie],
              ['Timmerwerk',                totals.timmerwerk],
              ['Vloeren',                   totals.vloeren],
              ['Overige',                   totals.overige],
              ['Overige 2',                 totals.overige2],
              ['Overige 3',                 totals.overige3],
            ] as [string, number][])
              .filter(([, v]) => v > 0)
              .map(([label, val]) => {
                const pct = totals.kosten > 0 ? (val / totals.kosten) * 100 : 0;
                return (
                  <tr key={label}>
                    <td style={{ color: 'var(--text-2)' }}>{label}</td>
                    <td className="r mono">{formatCurrency(val)}</td>
                    <td style={{ padding: '9px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
                        <div style={{ flex: 1, maxWidth: 80, height: 4, background: 'var(--border-subtle)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--kw-blue)', borderRadius: 2 }} />
                        </div>
                        <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--text-muted)', minWidth: 40, textAlign: 'right' }}>
                          {pct.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            {totals.kosten === 0 && (
              <tr>
                <td colSpan={3} style={{ padding: '20px 14px', color: 'var(--text-muted)', fontSize: 12, textAlign: 'center' }}>
                  Geen inkoopprijzen per categorie ingevuld.
                </td>
              </tr>
            )}
          </tbody>
          {totals.kosten > 0 && (
            <tfoot>
              <tr style={{ background: '#FAFBFC', borderTop: '2px solid var(--border)' }}>
                <td style={{ padding: '9px 14px', fontWeight: 700, fontSize: 12 }}>Totaal inkoopkosten</td>
                <td className="r mono" style={{ fontWeight: 700, padding: '9px 14px' }}>{formatCurrency(totals.kosten)}</td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>

        {/* Bottom summary: 5 cells */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          borderTop: '2px solid var(--border)',
          background: '#FAFBFC',
        }}>
          {[
            { label: 'Omzet',               val: totals.omzet,     color: 'var(--text)' },
            { label: 'Inkoopkosten',         val: totals.kosten,    color: 'var(--text)' },
            { label: 'AK-opslag',            val: akBedrag,         color: 'var(--text)' },
            { label: 'Totale kosten',        val: totaleKosten,     color: 'var(--text)', bold: true },
            { label: `Winst (${totals.winstPercentage.toFixed(1)}%)`, val: totals.winst, color: winstPos ? 'var(--green)' : 'var(--red)', bold: true },
          ].map(({ label, val, color, bold }, i) => (
            <div key={i} style={{ padding: '12px 16px', borderRight: i < 4 ? '1px solid var(--border)' : 'none' }}>
              <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 5 }}>
                {label}
              </div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 16, fontWeight: bold ? 700 : 500, color }}>
                {formatCurrency(val)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};
