import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Input, Select } from '../components/common';
import type { SpecSheetFormData, SpecWorkItemFormData, SpecSheetHeader } from '../types';
import { WORK_ITEM_CATEGORIES, DISCIPLINE_OPTIONS, AKKOORD_LABELS, AKKOORD_COLORS } from '../types';
import type { AkkoordStatus } from '../types';

const defaultHeader: SpecSheetHeader = {
  opdrachtgever: '',
  bouwdeel: '',
  project: '',
  verdieping: '1',
  projectNummer: '',
  specSheetNumber: 1, // Will be updated based on existing sheets
  omschrijving: '',
  datumUitvoering: '',
  datum: '',
  datumGemeld: '',
  discipline: 'Brandpreventie',
  datumVerstrekt: '',
  akkoord: 'NTB',
  ak: 15
};

const defaultWorkItem: SpecWorkItemFormData = {
  item: '',
  omschrijving: '',
  opmerking: '',
  aantal: '',
  ehd: 'stuks',
  prijsPerEhd: '',
  inkoopprijs: '',
  ak: '15',
  categorieen: {}
};

export const SpecSheetForm = () => {
  const navigate = useNavigate();
  const { projectId, sheetId } = useParams();
  const { addSpecSheet, updateSpecSheet, getProject, getSpecSheet, getSpecSheetsForProject } = useApp();

  const isEditing = Boolean(sheetId);
  const project = projectId ? getProject(projectId) : undefined;
  const existingSheet = sheetId ? getSpecSheet(sheetId) : undefined;

  const [header, setHeader] = useState<SpecSheetHeader>(defaultHeader);
  const [workItems, setWorkItems] = useState<SpecWorkItemFormData[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  // Load existing data if editing
  useEffect(() => {
    if (project && projectId) {
      const existingSheets = getSpecSheetsForProject(projectId);
      const nextNumber = existingSheets.length + 1;

      setHeader(prev => ({
        ...prev,
        opdrachtgever: project.customer.name,
        project: project.name,
        projectNummer: project.projectNummer,
        specSheetNumber: isEditing ? prev.specSheetNumber : nextNumber
      }));
    }

    if (isEditing && existingSheet) {
      setHeader(existingSheet.header);
      setWorkItems(existingSheet.workItems.map(item => ({
        item: item.item,
        omschrijving: item.omschrijving,
        opmerking: item.opmerking,
        aantal: item.aantal.toString(),
        ehd: item.ehd,
        prijsPerEhd: item.prijsPerEhd.toString(),
        inkoopprijs: item.inkoopprijs.toString(),
        ak: item.ak.toString(),
        categorieen: Object.fromEntries(
          Object.entries(item.categorieen).map(([key, value]) => [key, value.toString()])
        )
      })));
    }
  }, [project, projectId, isEditing, existingSheet, getSpecSheetsForProject]);

  if (!project || !projectId) {
    return (
      <Layout title="Specificatieblad">
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">Project niet gevonden.</p>
          <Button onClick={() => navigate('/projects')}>Terug naar Projecten</Button>
        </div>
      </Layout>
    );
  }

  const handleHeaderChange = (field: string, value: string | number) => {
    setHeader(prev => ({ ...prev, [field]: value }));
  };

  const addWorkItem = () => {
    setWorkItems(prev => {
      const newItems = [...prev, { ...defaultWorkItem }];
      setExpandedItems(exp => new Set([...exp, newItems.length - 1]));
      return newItems;
    });
  };

  const updateWorkItem = (index: number, field: string, value: string) => {
    setWorkItems(prev => {
      const newItems = [...prev];
      if (field.startsWith('categorieen.')) {
        const category = field.split('.')[1];
        newItems[index].categorieen[category] = value;
      } else {
        (newItems[index] as any)[field] = value;
      }

      // Auto-calculate omzet when aantal or prijsPerEhd changes
      if (field === 'aantal' || field === 'prijsPerEhd') {
        const aantal = parseFloat(newItems[index].aantal) || 0;
        const prijsPerEhd = parseFloat(newItems[index].prijsPerEhd) || 0;
        newItems[index].inkoopprijs = (aantal * prijsPerEhd).toString();
      }

      return newItems;
    });
  };

  const removeWorkItem = (index: number) => {
    setWorkItems(prev => prev.filter((_, i) => i !== index));
    setExpandedItems(prev => {
      const newSet = new Set<number>();
      prev.forEach(i => {
        if (i < index) newSet.add(i);
        else if (i > index) newSet.add(i - 1);
      });
      return newSet;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);
    try {
      const formData: SpecSheetFormData = {
        header,
        workItems: workItems.map(item => ({
          item: item.item,
          omschrijving: item.omschrijving,
          opmerking: item.opmerking,
          aantal: parseFloat(item.aantal) || 0,
          ehd: item.ehd,
          prijsPerEhd: parseFloat(item.prijsPerEhd) || 0,
          prijsTotaal: (parseFloat(item.aantal) || 0) * (parseFloat(item.prijsPerEhd) || 0),
          inkoopprijs: parseFloat(item.inkoopprijs) || 0,
          ak: parseFloat(item.ak) || 15,
          categorieen: Object.fromEntries(
            Object.entries(item.categorieen).map(([key, value]) => [key, parseFloat(value) || 0])
          )
        }))
      };

      if (isEditing && sheetId) {
        await updateSpecSheet(sheetId, formData);
      } else {
        await addSpecSheet(projectId, formData);
      }

      navigate(`/projects/${projectId}`);
    } catch (error) {
      console.error('Error saving spec sheet:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const disciplineOptions = DISCIPLINE_OPTIONS.map(discipline => ({
    value: discipline,
    label: discipline
  }));

  const akkoordOptions: AkkoordStatus[] = ['JA', 'NTB', 'NEE'];

  return (
    <Layout title={isEditing ? 'Specificatieblad Bewerken' : 'Nieuw Specificatieblad'}>
      <div className="space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">{isEditing ? 'Specificatieblad Bewerken' : 'Nieuw specificatieblad'}</h1>
        </div>

        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="flex items-center gap-2 text-sm">
            <button
              onClick={() => navigate('/projects')}
              className="text-slate-500 hover:text-slate-700"
            >
              Projecten
            </button>
            <span className="text-slate-400">/</span>
            <button
              onClick={() => navigate(`/projects/${projectId}`)}
              className="text-slate-500 hover:text-slate-700"
            >
              {project.name}
            </button>
            <span className="text-slate-400">/</span>
            <span className="text-slate-900">
              {isEditing ? 'Bewerken' : 'Nieuw specificatieblad'}
            </span>
          </nav>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Header Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-slate-900">Specificatie informatie</h2>
                <div className="flex gap-40 items-end">
                  <div className="w-156">
                    <Input
                      label="OMSCHRIJVING"
                      value={header.omschrijving}
                      onChange={e => handleHeaderChange('omschrijving', e.target.value)}
                      placeholder="Titel van de specificatie"
                      required
                    />
                  </div>
                  <div className="flex flex-col">
                    <label className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">
                      AKKOORD
                    </label>
                    <div className="flex gap-1 h-10">
                      {akkoordOptions.map(status => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => handleHeaderChange('akkoord', status)}
                          className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 border-2 ${header.akkoord === status
                            ? AKKOORD_COLORS[status]
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'}`}
                        >
                          {AKKOORD_LABELS[status]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                <Input
                  label="OPDRACHTGEVER"
                  value={header.opdrachtgever}
                  onChange={e => handleHeaderChange('opdrachtgever', e.target.value)}
                  placeholder="Naam opdrachtgever"
                />

                <Input
                  label="BOUWDEEL"
                  value={header.bouwdeel}
                  onChange={e => handleHeaderChange('bouwdeel', e.target.value)}
                  placeholder="Bouwdeel"
                />

                <Input
                  label="VERDIEPING"
                  value={header.verdieping}
                  onChange={e => handleHeaderChange('verdieping', e.target.value)}
                  placeholder="1"
                />

                <Select
                  label="DISCIPLINE"
                  value={header.discipline}
                  onChange={e => handleHeaderChange('discipline', e.target.value)}
                  options={disciplineOptions}
                />

                <Input
                  label="DATUM"
                  type="date"
                  value={header.datum}
                  onChange={e => handleHeaderChange('datum', e.target.value)}
                />

                <Input
                  label="DATUM GEMELD"
                  type="date"
                  value={header.datumGemeld}
                  onChange={e => handleHeaderChange('datumGemeld', e.target.value)}
                />

                <Input
                  label="DATUM UITVOERING"
                  type="date"
                  value={header.datumUitvoering}
                  onChange={e => handleHeaderChange('datumUitvoering', e.target.value)}
                />

                <Input
                  label="DATUM VERSTREKT"
                  type="date"
                  value={header.datumVerstrekt}
                  onChange={e => handleHeaderChange('datumVerstrekt', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Work Items Section */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-slate-900">Werkzaamheden</h2>
              <Button type="button" onClick={addWorkItem} size="sm">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Regel Toevoegen
              </Button>
            </div>

            {workItems.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <p>Geen werkzaamheden toegevoegd.</p>
                <p className="text-sm mt-1">Klik op "Regel Toevoegen" om te beginnen.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {workItems.map((item, index) => {
                  const isExpanded = expandedItems.has(index);
                  return (
                    <div key={index} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center">
                          <button
                            type="button"
                            onClick={() => setExpandedItems(prev => {
                              const newSet = new Set(prev);
                              if (newSet.has(index)) newSet.delete(index);
                              else newSet.add(index);
                              return newSet;
                            })}
                            className="mr-2 text-slate-600 hover:text-slate-800 p-1"
                          >
                            {isExpanded ? '−' : '+'}
                          </button>
                          <h3 className="font-medium text-slate-900">Regel {index + 1}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeWorkItem(index)}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>

                      {isExpanded && (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                            <div className="lg:col-span-2">
                              <Input
                                label="OMSCHRIJVING"
                                value={item.omschrijving}
                                onChange={e => updateWorkItem(index, 'omschrijving', e.target.value)}
                                placeholder="Beschrijving"
                              />
                            </div>

                            <Input
                              label="OPMERKING"
                              value={item.opmerking}
                              onChange={e => updateWorkItem(index, 'opmerking', e.target.value)}
                              placeholder="Opmerking"
                            />

                            <Input
                              label="EHD"
                              value={item.ehd}
                              onChange={e => updateWorkItem(index, 'ehd', e.target.value)}
                              placeholder="stuks"
                            />

                            <Input
                              label="AANTAL (#)"
                              type="number"
                              value={item.aantal}
                              onChange={e => updateWorkItem(index, 'aantal', e.target.value)}
                              placeholder="0"
                              min="0"
                              step="0.01"
                            />

                            <Input
                              label="PRIJS/EHD (€)"
                              type="number"
                              value={item.prijsPerEhd}
                              onChange={e => updateWorkItem(index, 'prijsPerEhd', e.target.value)}
                              placeholder="0.00"
                              min="0"
                              step="0.01"
                            />

                            <Input
                              label="OMZET (€)"
                              type="number"
                              value={item.inkoopprijs}
                              onChange={e => updateWorkItem(index, 'inkoopprijs', e.target.value)}
                              placeholder="0.00"
                              min="0"
                              step="0.01"
                            />

                            <Input
                              label="AK %"
                              type="number"
                              value={item.ak}
                              onChange={e => updateWorkItem(index, 'ak', e.target.value)}
                              placeholder="15"
                              min="0"
                              max="100"
                              step="1.0"
                            />
                          </div>

                          {/* Category Inputs */}
                          <div className="border-t border-slate-200 pt-4">
                            <h4 className="text-base font-medium text-slate-900 mb-3">Inkoopprijs per categorie (€)</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {WORK_ITEM_CATEGORIES.map(category => (
                                <Input
                                  key={category}
                                  label={category.toUpperCase()}
                                  type="number"
                                  value={item.categorieen[category] || ''}
                                  onChange={e => updateWorkItem(index, `categorieen.${category}`, e.target.value)}
                                  placeholder="0.00"
                                  min="0"
                                  step="0.01"
                                />
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(`/projects/${projectId}`)}
            >
              Annuleren
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {isEditing ? 'Wijzigingen Opslaan' : 'Specificatieblad Aanmaken'}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};