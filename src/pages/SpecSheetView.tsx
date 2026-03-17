import { useParams, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button } from '../components/common';
import { formatCurrency, formatDate } from '../lib/validation';
import { AKKOORD_LABELS, AKKOORD_COLORS } from '../types';

export const SpecSheetView = () => {
  const navigate = useNavigate();
  const { projectId, sheetId } = useParams();
  const { getProject, getSpecSheet } = useApp();

  const project = projectId ? getProject(projectId) : undefined;
  const specSheet = sheetId ? getSpecSheet(sheetId) : undefined;

  if (!project || !projectId || !specSheet || !sheetId) {
    return (
      <Layout title="Specificatieblad">
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">Specificatieblad niet gevonden.</p>
          <Button onClick={() => navigate(`/projects/${projectId}`)}>Terug naar Project</Button>
        </div>
      </Layout>
    );
  }

  const { header, workItems, totals } = specSheet;

  return (
    <Layout title={`${header.specSheetNumber}) ${header.omschrijving}`}>
      <div className="space-y-6">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-sm">
            <Link to="/projects" className="text-slate-500 hover:text-slate-700">
              Projecten
            </Link>
            <span className="text-slate-400">/</span>
            <Link to={`/projects/${projectId}`} className="text-slate-500 hover:text-slate-700">
              {project.name}
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-slate-900">{header.specSheetNumber}) {header.omschrijving}</span>
          </nav>
        </div>

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{header.specSheetNumber}) {header.omschrijving}</h1>
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-3 py-1 rounded-full text-sm font-medium border ${AKKOORD_COLORS[header.akkoord]}`}>
                Akkoord: {AKKOORD_LABELS[header.akkoord]}
              </span>
              <span className="text-slate-500">{project.name} - {header.bouwdeel}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Link to={`/projects/${projectId}/specsheets/${sheetId}/edit`}>
              <Button variant="secondary">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Bewerken
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Header Information */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Specificatieblad Informatie</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-slate-500">OPDRACHTGEVER:</span>
                <p className="text-slate-900">{header.opdrachtgever}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">BOUWDEEL:</span>
                <p className="text-slate-900">{header.bouwdeel}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">VERDIEPING:</span>
                <p className="text-slate-900">{header.verdieping}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">PROJECT NUMMER:</span>
                <p className="text-slate-900 font-semibold">{header.projectNummer}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">DATUM UITVOERING:</span>
                <p className="text-slate-900">{header.datumUitvoering ? formatDate(header.datumUitvoering) : '-'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">DATUM:</span>
                <p className="text-slate-900">{header.datum ? formatDate(header.datum) : '-'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">DATUM GEMELD:</span>
                <p className="text-slate-900">{header.datumGemeld ? formatDate(header.datumGemeld) : '-'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">DISCIPLINE:</span>
                <p className="text-slate-900">{header.discipline}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">AKKOORD:</span>
                <p className={`inline-flex px-2 py-1 rounded text-sm font-medium border ${AKKOORD_COLORS[header.akkoord]}`}>
                  {AKKOORD_LABELS[header.akkoord]}
                </p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">DATUM VERSTREKT:</span>
                <p className="text-slate-900">{header.datumVerstrekt ? formatDate(header.datumVerstrekt) : '-'}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-slate-500">AK %:</span>
                <p className="text-slate-900">{header.ak}%</p>
              </div>
            </div>
          </div>

          {/* Work Items List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-900">WERKZAAMHEDEN ({workItems.length})</h2>
              </div>

              {workItems.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-slate-500">Geen werkzaamheden toegevoegd.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {workItems.map((item, index) => (
                    <div key={item.id} className="px-6 py-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="grid grid-cols-2 gap-3 mb-2">
                            <span className="text-sm font-medium text-slate-900">Regel {index + 1}</span>
                            <p className="col-span-2 text-sm text-slate-900"><strong>Omschrijving:</strong> {item.omschrijving}</p>
                          </div>
                          {item.opmerking && (
                            <p className="text-sm text-slate-600 mb-2"><strong>OPMERKING:</strong> {item.opmerking}</p>
                          )}
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-xs">
                            <div>
                              <span className="text-slate-500">Aantal:</span>
                              <p className="font-medium">{item.aantal} {item.ehd}</p>
                            </div>
                            <div>
                              <span className="text-slate-500">Prijs/ehd:</span>
                              <p className="font-medium">{formatCurrency(item.prijsPerEhd)}</p>
                            </div>
                            <div>
                              <span className="text-slate-500">Omzet:</span>
                              <p className="font-medium">{formatCurrency(item.prijsTotaal)}</p>
                            </div>
                            <div>
                              <span className="text-slate-500">Kosten:</span>
                              <p className="font-medium">{formatCurrency(item.inkoopprijs)}</p>
                            </div>
                            <div>
                              <span className="text-slate-500">Winst:</span>
                              <p className="font-medium">{formatCurrency(item.prijsTotaal - item.inkoopprijs)}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Totals Summary */}
        <div className="mt-6 bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-6">TOTAALOVERZICHT</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-sm text-slate-500">Omzet</p>
              <p className="text-lg font-semibold tracking-tight tabular-nums text-slate-900">{formatCurrency(totals.omzet)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Materiaal MS W/P</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.materiaalMsWp)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Arbeid MS W/P</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.arbeidMsWp)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Afwerken MS</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.afwerkenMs)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Materiaal Systeemplafonds</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.materiaalSysteemplafonds)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Arbeid Systeemplafonds</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.arbeidSysteemplafonds)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Transport</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.transport)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Stucwerk</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.stucwerk)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Schilderwerk</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.schilderwerk)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Tegelwerk</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.tegelwerk)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Brandpreventie</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.brandpreventie)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Timmerwerk</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.timmerwerk)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Vloeren</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.vloeren)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Overige</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.overige)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Overige2</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.overige2)}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-500">Overige3</p>
              <p className="text-lg font-semibold text-slate-900">{formatCurrency(totals.overige3)}</p>
            </div>
          </div>

          <div className="border-t border-zinc-100 mt-6 pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Omzet</p>
                <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">{formatCurrency(totals.omzet)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Kosten</p>
                <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">{formatCurrency(totals.kosten)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">AK</p>
                <p className="text-2xl font-bold tracking-tight tabular-nums text-slate-900">{formatCurrency(totals.omzet - totals.kostenTotaal - totals.winst)}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-muted-foreground">Winst ({totals.winstPercentage.toFixed(1)}%)</p>
                <p className="text-2xl font-bold tracking-tight tabular-nums text-emerald-600">{formatCurrency(totals.winst)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};