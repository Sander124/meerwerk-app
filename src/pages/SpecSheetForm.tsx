import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Input, Select } from '../components/common';
import type { SpecSheetFormData, SpecWorkItemFormData, SpecSheetHeader } from '../types';
import { WORK_ITEM_CATEGORIES, DISCIPLINE_OPTIONS, AKKOORD_OPTIONS } from '../types';
import { formatCurrency } from '../lib/validation';
import { Plus, Trash2, ChevronDown } from 'lucide-react';

const ALL_CATS = WORK_ITEM_CATEGORIES as readonly string[];

const emptyHeader = (): SpecSheetHeader => ({
  opdrachtgever: '', bouwdeel: '', project: '', verdieping: '1',
  projectNummer: '', specSheetNumber: 1, omschrijving: '',
  datumUitvoering: '', datum: new Date().toISOString().split('T')[0],
  datumGemeld: '', discipline: 'Brandpreventie', datumVerstrekt: '',
  ak: 15, akkoordStatus: 'NTB',
});

const emptyItem = (): SpecWorkItemFormData => ({
  item: '', omschrijving: '', opmerking: '',
  aantal: '', ehd: 'stuks', prijsPerEhd: '',
  inkoopprijs: '', ak: '15', categorieen: {},
});

/** Sum of category unit-prices for one item (per ehd) */
const catSomPerEhd = (item: SpecWorkItemFormData) =>
  ALL_CATS.reduce((s, cat) => s + (parseFloat(item.categorieen[cat] || '0') || 0), 0);

const ROW_GRID = '64px 1fr 180px 76px 56px 104px 100px 100px 56px 28px';

export const SpecSheetForm = () => {
  const navigate = useNavigate();
  const { projectId, sheetId } = useParams();
  const { addSpecSheet, updateSpecSheet, getProject, getSpecSheet, getSpecSheetsForProject } = useApp();

  const isEditing = Boolean(sheetId);
  const project  = projectId ? getProject(projectId)  : undefined;
  const existing = sheetId   ? getSpecSheet(sheetId)  : undefined;

  const [header, setHeader]     = useState<SpecSheetHeader>(emptyHeader());
  const [items, setItems]       = useState<SpecWorkItemFormData[]>([]);
  const [openCats, setOpenCats] = useState<boolean[]>([]);
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    if (project && projectId) {
      const sheets = getSpecSheetsForProject(projectId);
      setHeader(prev => ({
        ...prev,
        opdrachtgever: project.customer.name,
        project: project.name,
        projectNummer: project.projectNummer,
        specSheetNumber: isEditing ? prev.specSheetNumber : sheets.length + 1,
      }));
    }
    if (isEditing && existing) {
      setHeader({
        ...existing.header,
        akkoordStatus: existing.header.akkoordStatus ?? 'NTB',
      });
      const mapped = existing.workItems.map(w => ({
        item: w.item, omschrijving: w.omschrijving, opmerking: w.opmerking,
        aantal: String(w.aantal), ehd: w.ehd,
        prijsPerEhd: String(w.prijsPerEhd),
        inkoopprijs: String(w.inkoopprijs),
        ak: String(w.ak),
        categorieen: Object.fromEntries(
          Object.entries(w.categorieen).map(([k, v]) => [k, String(v)])
        ),
      }));
      setItems(mapped);
      setOpenCats(mapped.map(() => false));
    }
  }, [project, projectId, isEditing, existing, getSpecSheetsForProject]);

  // Live totals
  const live = useMemo(() => {
    let omzet = 0, kosten = 0, ak = 0;
    items.forEach(it => {
      const n = parseFloat(it.aantal) || 0;
      const p = parseFloat(it.prijsPerEhd) || 0;
      const a = parseFloat(it.ak) || 15;
      const o = n * p;
      omzet  += o;
      ak     += o * (a / 100);
      kosten += catSomPerEhd(it) * n;
    });
    const kostenTotaal = kosten + ak;
    const winst = omzet - kostenTotaal;
    return { omzet, kosten, ak, kostenTotaal, winst, pct: omzet > 0 ? (winst / omzet) * 100 : 0 };
  }, [items]);

  if (!project || !projectId) {
    return (
      <Layout title="Specificatieblad">
        <div className="empty-state">
          <div className="es-title">Project niet gevonden</div>
          <Button variant="secondary" onClick={() => navigate('/projects')}>Terug</Button>
        </div>
      </Layout>
    );
  }

  const setH = (field: string, val: string | number) =>
    setHeader(prev => ({ ...prev, [field]: val }));

  const addItem = () => {
    setItems(prev => [...prev, emptyItem()]);
    setOpenCats(prev => [...prev, false]);
  };

  const removeItem = (i: number) => {
    setItems(prev => prev.filter((_, j) => j !== i));
    setOpenCats(prev => prev.filter((_, j) => j !== i));
  };

  const updateItem = (i: number, field: string, val: string) => {
    setItems(prev => {
      const next = [...prev];
      if (field.startsWith('cat.')) {
        const cat = field.slice(4);
        next[i] = { ...next[i], categorieen: { ...next[i].categorieen, [cat]: val } };
      } else {
        next[i] = { ...next[i], [field]: val };
      }
      // Recalculate inkoopprijs = aantal × sum(categorieen unit prices)
      // This is the purchase cost, NOT the sell price (omzet)
      const n      = parseFloat(next[i].aantal) || 0;
      const catSom = catSomPerEhd(next[i]);
      next[i].inkoopprijs = catSom > 0 ? String(n * catSom) : '0';
      return next;
    });
  };

  const toggleCat = (i: number) =>
    setOpenCats(prev => prev.map((v, j) => (j === i ? !v : v)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data: SpecSheetFormData = {
        header,
        workItems: items.map(it => {
          const n      = parseFloat(it.aantal) || 0;
          const p      = parseFloat(it.prijsPerEhd) || 0;
          const catSom = catSomPerEhd(it);
          return {
            item: it.item, omschrijving: it.omschrijving, opmerking: it.opmerking,
            aantal: n, ehd: it.ehd,
            prijsPerEhd: p,
            prijsTotaal: n * p,
            inkoopprijs: catSom > 0 ? n * catSom : 0,  // purchase cost from categories
            ak: parseFloat(it.ak) || 15,
            categorieen: Object.fromEntries(
              Object.entries(it.categorieen).map(([k, v]) => [k, parseFloat(v) || 0])
            ),
          };
        }),
      };
      if (isEditing && sheetId) { await updateSpecSheet(sheetId, data); }
      else                       { await addSpecSheet(projectId, data); }
      navigate(`/projects/${projectId}`);
    } finally { setSaving(false); }
  };

  const disciplineOptions = DISCIPLINE_OPTIONS.map(d => ({ value: d, label: d }));

  // Akkoord badge styling
  const akkoordStyle = {
    JA:  { bg: '#DCFCE7', color: '#166534', border: '#86EFAC' },
    NTB: { bg: '#FEF3C7', color: '#78400A', border: '#FCD34D' },
    NEE: { bg: '#FEE2E2', color: '#991B1B', border: '#FCA5A5' },
  };
  const akStyle = akkoordStyle[header.akkoordStatus] ?? akkoordStyle.NTB;

  return (
    <>
      <Layout
        title={isEditing ? 'Specificatieblad bewerken' : 'Nieuw specificatieblad'}
        breadcrumbs={[
          { label: 'Projecten',  to: '/projects' },
          { label: project.name, to: `/projects/${projectId}` },
          { label: isEditing ? 'Bewerken' : 'Nieuw' },
        ]}
        actions={
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '3px 10px', borderRadius: 'var(--r-md)',
            background: akStyle.bg, border: `1px solid ${akStyle.border}`,
            fontSize: 11.5, fontWeight: 700, color: akStyle.color,
          }}>
            Akkoord:
            <select
              value={header.akkoordStatus}
              onChange={e => setH('akkoordStatus', e.target.value)}
              style={{
                background: 'transparent', border: 'none', outline: 'none',
                fontFamily: 'var(--font)', fontWeight: 700, fontSize: 11.5,
                color: akStyle.color, cursor: 'pointer',
              }}
            >
              {AKKOORD_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        }
      >
        <form onSubmit={handleSubmit} style={{ paddingBottom: 68 }}>

          {/* ── Specificatie-informatie ────────────────── */}
          <div className="panel">
            <div className="panel-head">
              <span className="panel-head-title">Specificatie-informatie</span>
              {/* Akkoord status also shown in the panel for clarity */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '3px 10px', borderRadius: 'var(--r-md)',
                background: akStyle.bg, border: `1px solid ${akStyle.border}`,
                fontSize: 11, fontWeight: 700, color: akStyle.color,
              }}>
                <span>Akkoord:</span>
                <span style={{ letterSpacing: '0.05em' }}>{header.akkoordStatus}</span>
              </div>
            </div>
            <div className="panel-body">
              <div style={{ marginBottom: 12 }}>
                <Input
                  label="Omschrijving *"
                  value={header.omschrijving}
                  onChange={e => setH('omschrijving', e.target.value)}
                  placeholder="Korte, duidelijke titel van deze specificatie"
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
                <Input label="Opdrachtgever" value={header.opdrachtgever}
                  onChange={e => setH('opdrachtgever', e.target.value)} placeholder="Naam" />
                <Input label="Bouwdeel" value={header.bouwdeel}
                  onChange={e => setH('bouwdeel', e.target.value)} placeholder="Bouwdeel" />
                <Input label="Verdieping" value={header.verdieping}
                  onChange={e => setH('verdieping', e.target.value)} placeholder="1" />
                <Select label="Discipline" value={header.discipline}
                  onChange={e => setH('discipline', e.target.value)} options={disciplineOptions} />
                {/* Akkoord status as a proper field in the grid */}
                <Select
                  label="Akkoord status"
                  value={header.akkoordStatus}
                  onChange={e => setH('akkoordStatus', e.target.value)}
                  options={AKKOORD_OPTIONS}
                />
                <Input label="Datum" type="date" value={header.datum}
                  onChange={e => setH('datum', e.target.value)} />
                <Input label="Datum gemeld" type="date" value={header.datumGemeld}
                  onChange={e => setH('datumGemeld', e.target.value)} />
                <Input label="Datum uitvoering" type="date" value={header.datumUitvoering}
                  onChange={e => setH('datumUitvoering', e.target.value)} />
                <Input label="Datum verstrekt" type="date" value={header.datumVerstrekt}
                  onChange={e => setH('datumVerstrekt', e.target.value)} />
              </div>
            </div>
          </div>

          {/* ── Werkregels ───────────────────────────────── */}
          <div className="panel">
            <div className="panel-head">
              <span className="panel-head-title">
                Werkregels
                <span style={{ marginLeft: 7, fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-muted)', fontWeight: 400 }}>
                  {items.length}
                </span>
              </span>
              <Button type="button" size="sm" onClick={addItem}>
                <Plus size={12} /> Regel toevoegen
              </Button>
            </div>

            {/* Column headers */}
            {items.length > 0 && (
              <div style={{
                display: 'grid', gridTemplateColumns: ROW_GRID,
                gap: 8, padding: '7px 12px 6px',
                background: '#F7F8FA', borderBottom: '1px solid var(--border)',
                position: 'sticky', top: 'var(--header-height)', zIndex: 5,
              }}>
                {['Item','Omschrijving','Opmerking','Aantal','EHD','Verkoopprijs/ehd','Omzet','Inkoopprijs','AK %',''].map(h => (
                  <span key={h} style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                    {h}
                  </span>
                ))}
              </div>
            )}

            <div style={{ padding: items.length > 0 ? '8px 10px' : 0 }}>
              {items.length === 0 ? (
                <div className="empty-state" style={{ padding: '32px 24px' }}>
                  <div className="es-desc">Nog geen werkregels. Klik "Regel toevoegen" om te beginnen.</div>
                </div>
              ) : items.map((it, idx) => {
                const n            = parseFloat(it.aantal) || 0;
                const p            = parseFloat(it.prijsPerEhd) || 0;
                const omzetRow     = n * p;
                const catSom       = catSomPerEhd(it);
                const inkoopRow    = n * catSom;
                const catOpen      = openCats[idx] ?? false;
                const filledCats   = ALL_CATS.filter(c => parseFloat(it.categorieen[c] || '0') > 0).length;

                return (
                  <div key={idx} className="wrow">
                    <div className="wrow-body" style={{ gridTemplateColumns: ROW_GRID }}>
                      <Input value={it.item}
                        onChange={e => updateItem(idx, 'item', e.target.value)} placeholder="A1" />
                      <Input value={it.omschrijving}
                        onChange={e => updateItem(idx, 'omschrijving', e.target.value)}
                        placeholder="Omschrijving werkzaamheid" />
                      <Input value={it.opmerking}
                        onChange={e => updateItem(idx, 'opmerking', e.target.value)} placeholder="Opmerking" />
                      <Input type="number" mono value={it.aantal}
                        onChange={e => updateItem(idx, 'aantal', e.target.value)}
                        placeholder="0" min="0" step="0.01" />
                      <Input value={it.ehd}
                        onChange={e => updateItem(idx, 'ehd', e.target.value)} placeholder="st" />
                      <Input type="number" mono value={it.prijsPerEhd}
                        onChange={e => updateItem(idx, 'prijsPerEhd', e.target.value)}
                        placeholder="0.00" min="0" step="0.01" />

                      {/* Omzet: auto from aantal × verkoopprijs/ehd */}
                      <div className={`calc-display ${omzetRow > 0 ? 'has-val' : ''}`}
                           title="Omzet = aantal × verkoopprijs/ehd">
                        {omzetRow > 0 ? formatCurrency(omzetRow) : '—'}
                      </div>

                      {/* Inkoopprijs: auto from aantal × sum(categorieen unit prices) */}
                      <div
                        title="Inkoopprijs = aantal × som inkoopprijzen per categorie"
                        style={{
                          background: inkoopRow > 0 ? '#F0FDF4' : '#F5F7FA',
                          border: `1px solid ${inkoopRow > 0 ? '#86EFAC' : 'var(--border-subtle)'}`,
                          borderRadius: 'var(--r-sm)', height: 30,
                          display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
                          padding: '0 9px',
                          fontFamily: 'var(--mono)', fontSize: 12,
                          color: inkoopRow > 0 ? 'var(--green)' : 'var(--text-faint)',
                          fontWeight: inkoopRow > 0 ? 600 : 400,
                        }}
                      >
                        {inkoopRow > 0 ? formatCurrency(inkoopRow) : '—'}
                      </div>

                      <Input type="number" mono value={it.ak}
                        onChange={e => updateItem(idx, 'ak', e.target.value)}
                        placeholder="15" min="0" max="100" />

                      <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
                        <button type="button" className="btn btn-ghost btn-sm"
                          style={{ color: 'var(--text-faint)', padding: '0 3px' }}
                          onClick={() => removeItem(idx)}
                          onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-faint)')}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Category toggle */}
                    <div className={`wrow-footer ${catOpen ? 'open' : ''}`} onClick={() => toggleCat(idx)}>
                      <ChevronDown size={12} className="chev" />
                      Inkoopprijzen per categorie (eenheidsprijs per ehd)
                      {filledCats > 0 && (
                        <span style={{
                          marginLeft: 6, background: 'var(--kw-blue-subtle)', color: 'var(--kw-blue-dark)',
                          padding: '1px 6px', borderRadius: 3, fontSize: 10, fontWeight: 700,
                        }}>{filledCats} ingevuld</span>
                      )}
                      {catSom > 0 && (
                        <span style={{ marginLeft: 'auto', fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text-2)', display: 'flex', gap: 14 }}>
                          <span>
                            <span style={{ color: 'var(--text-muted)', fontSize: 10, marginRight: 4 }}>SOM/EHD</span>
                            {formatCurrency(catSom)}
                          </span>
                          <span>
                            <span style={{ color: 'var(--text-muted)', fontSize: 10, marginRight: 4 }}>TOTAAL INKOOP</span>
                            <span style={{ fontWeight: 700, color: 'var(--green)' }}>{formatCurrency(inkoopRow)}</span>
                          </span>
                        </span>
                      )}
                    </div>

                    {catOpen && (
                      <CategoryGrid item={it} idx={idx} aantal={n} catSom={catSom} inkoopTotaal={inkoopRow} updateItem={updateItem} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
            <Button type="button" variant="secondary" onClick={() => navigate(`/projects/${projectId}`)}>Annuleren</Button>
            <Button type="submit" isLoading={saving}>
              {isEditing ? 'Wijzigingen opslaan' : 'Specificatieblad aanmaken'}
            </Button>
          </div>
        </form>
      </Layout>

      {/* ── Live totals bar ─────────────────────────────── */}
      <div className="totals-bar">
        <div className="tbar-item">
          <span className="tbar-label">Omzet</span>
          <span className="tbar-val">{formatCurrency(live.omzet)}</span>
        </div>
        <div className="tbar-item">
          <span className="tbar-label">Inkoopkosten</span>
          <span className="tbar-val">{formatCurrency(live.kosten)}</span>
        </div>
        <div className="tbar-item">
          <span className="tbar-label">AK-opslag</span>
          <span className="tbar-val" style={{ color: '#6A8CAA' }}>{formatCurrency(live.ak)}</span>
        </div>
        <div className="tbar-item">
          <span className="tbar-label">Totale kosten</span>
          <span className="tbar-val" style={{ color: '#C0D4E4' }}>{formatCurrency(live.kostenTotaal)}</span>
        </div>
        <div className="tbar-item" style={{ marginLeft: 'auto' }}>
          <span className="tbar-label">Winst{live.omzet > 0 ? ` (${live.pct.toFixed(1)}%)` : ''}</span>
          <span className={`tbar-val ${live.winst >= 0 ? 'pos' : 'neg'}`}>{formatCurrency(live.winst)}</span>
        </div>
      </div>
    </>
  );
};

// ── Category grid ────────────────────────────────────
interface CatGridProps {
  item: SpecWorkItemFormData;
  idx: number;
  aantal: number;
  catSom: number;
  inkoopTotaal: number;
  updateItem: (i: number, field: string, val: string) => void;
}

const CategoryGrid = ({ item, idx, aantal, catSom, inkoopTotaal, updateItem }: CatGridProps) => {
  const COLS = 5;
  const rows: string[][] = [];
  for (let i = 0; i < ALL_CATS.length; i += COLS) rows.push(ALL_CATS.slice(i, i + COLS) as string[]);

  const cb: React.CSSProperties = { borderRight: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' };

  return (
    <div style={{ background: '#FAFBFC', borderTop: '1px solid var(--border-subtle)' }}>
      {rows.map((rowCats, ri) => (
        <div key={ri}>
          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
            {rowCats.map((cat, ci) => (
              <div key={cat} style={{ ...cb, padding: '5px 8px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', background: '#F2F4F7', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', borderLeft: ci === 0 ? 'none' : undefined }}>
                {cat}
              </div>
            ))}
            {rowCats.length < COLS && Array.from({ length: COLS - rowCats.length }).map((_, i) => (
              <div key={`ph${i}`} style={{ ...cb, background: '#F2F4F7' }} />
            ))}
          </div>
          {/* Inputs */}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
            {rowCats.map((cat, ci) => {
              const val = item.categorieen[cat] || '';
              const n   = parseFloat(val) || 0;
              return (
                <div key={cat} style={{ ...cb, padding: '5px 6px', borderLeft: ci === 0 ? 'none' : undefined }}>
                  <input
                    type="number" value={val}
                    onChange={e => updateItem(idx, `cat.${cat}`, e.target.value)}
                    placeholder="0.00" min="0" step="0.01"
                    style={{
                      width: '100%', height: 26, padding: '0 6px',
                      border: `1px solid ${n > 0 ? 'var(--kw-blue)' : 'var(--border)'}`,
                      borderRadius: 'var(--r-sm)',
                      background: n > 0 ? 'var(--kw-blue-subtle)' : 'white',
                      fontFamily: 'var(--mono)', fontSize: 12, textAlign: 'right', outline: 'none',
                      color: n > 0 ? 'var(--kw-blue-dark)' : 'var(--text)',
                      transition: 'border-color 0.1s, background 0.1s',
                    }}
                    onFocus={e => { e.target.style.borderColor = 'var(--kw-blue)'; e.target.style.boxShadow = '0 0 0 2px rgba(75,163,199,0.18)'; }}
                    onBlur={e => { const v = parseFloat(e.target.value)||0; e.target.style.borderColor = v > 0 ? 'var(--kw-blue)' : 'var(--border)'; e.target.style.boxShadow = 'none'; e.target.style.background = v > 0 ? 'var(--kw-blue-subtle)' : 'white'; }}
                  />
                </div>
              );
            })}
            {rowCats.length < COLS && Array.from({ length: COLS - rowCats.length }).map((_, i) => (
              <div key={`pi${i}`} style={{ ...cb, padding: '5px 6px' }} />
            ))}
          </div>
          {/* Per-category totals */}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)`, background: '#F0F4F8' }}>
            {rowCats.map((cat, ci) => {
              const u = parseFloat(item.categorieen[cat] || '0') || 0;
              const t = aantal * u;
              return (
                <div key={cat} style={{ padding: '4px 8px', borderRight: '1px solid var(--border-subtle)', borderBottom: ri < rows.length - 1 ? '2px solid var(--border)' : 'none', borderLeft: ci === 0 ? 'none' : undefined, minHeight: 26, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                  {u > 0
                    ? <span style={{ fontFamily: 'var(--mono)', fontSize: 11.5, fontWeight: 600, color: 'var(--kw-blue-dark)' }}>{formatCurrency(t)}</span>
                    : <span style={{ fontSize: 11, color: '#C8D2DC' }}>—</span>
                  }
                </div>
              );
            })}
            {rowCats.length < COLS && Array.from({ length: COLS - rowCats.length }).map((_, i) => (
              <div key={`pt${i}`} style={{ padding: '4px 8px', borderRight: i < COLS - rowCats.length - 1 ? '1px solid var(--border-subtle)' : 'none' }} />
            ))}
          </div>
        </div>
      ))}

      {/* Grand summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', background: '#E8EEF4', borderTop: '2px solid var(--border)' }}>
        <div style={{ padding: '9px 12px', borderRight: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 3 }}>Som inkoopprijs / ehd</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 600, color: catSom > 0 ? 'var(--text)' : 'var(--text-faint)' }}>
            {catSom > 0 ? formatCurrency(catSom) : '—'}
          </div>
          {catSom > 0 && <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>Som van alle categorieën per eenheid</div>}
        </div>
        <div style={{ padding: '9px 12px', borderRight: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 3 }}>
            Totaal inkoopprijs ({aantal} {item.ehd || 'ehd'} × som)
          </div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700, color: inkoopTotaal > 0 ? 'var(--green)' : 'var(--text-faint)' }}>
            {inkoopTotaal > 0 ? formatCurrency(inkoopTotaal) : '—'}
          </div>
          {inkoopTotaal > 0 && <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>{aantal} × {formatCurrency(catSom)}</div>}
        </div>
        <div style={{ padding: '9px 12px' }}>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', marginBottom: 3 }}>Omzet vs. inkoop</div>
          {inkoopTotaal > 0 && (parseFloat(item.prijsPerEhd) || 0) > 0 ? (() => {
            const o = (parseFloat(item.aantal) || 0) * (parseFloat(item.prijsPerEhd) || 0);
            const m = o - inkoopTotaal;
            const mp = o > 0 ? (m / o) * 100 : 0;
            return (
              <>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 14, fontWeight: 700, color: m >= 0 ? 'var(--green)' : 'var(--red)' }}>{formatCurrency(m)}</div>
                <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 2 }}>Marge vóór AK: {mp.toFixed(1)}%</div>
              </>
            );
          })() : <div style={{ fontSize: 12, color: 'var(--text-faint)' }}>—</div>}
        </div>
      </div>
    </div>
  );
};
