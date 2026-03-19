import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Modal } from '../components/common';
import { formatCurrency, formatDate } from '../lib/validation';
import { exportProjectToJSON, downloadJSON, generateFilename } from '../lib/storage';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_COLORS,
  AKKOORD_LABELS,
  AKKOORD_COLORS
} from '../types';
import { calculateProjectTotal } from '../lib/calculations';
import type { SpecSheet } from '../types';

export const ProjectView = () => {
  const { id } = useParams();
  const { getProject, getSpecSheetsForProject, getWorkItemsForProject, deleteSpecSheet } = useApp();

  const project = id ? getProject(id) : undefined;
  const specSheets = id ? getSpecSheetsForProject(id) : [];
  const workItems = id ? getWorkItemsForProject(id) : [];
  const projectTotal = id ? calculateProjectTotal(specSheets, id) : { meerwerk: 0, minderwerk: 0, netBalance: 0 };
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [sheetToDelete, setSheetToDelete] = useState<SpecSheet | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!project || !id) {
    return (
      <Layout title="Project">
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">Project niet gevonden.</p>
          <Link to="/projects">
            <Button>Terug naar Projecten</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleExport = () => {
    const json = exportProjectToJSON(project, specSheets, workItems);
    const filename = generateFilename(`project_${project.name.replace(/\s+/g, '_')}`);
    downloadJSON(json, filename);
  };

  const handleDeleteSheet = async () => {
    if (!sheetToDelete) return;

    setIsDeleting(true);
    try {
      await deleteSpecSheet(sheetToDelete.id);
      setSheetToDelete(null);
      setShowDeleteModal(false);
    } catch (error) {
      console.error('Error deleting spec sheet:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Layout title={project.name}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Link to="/projects" className="text-slate-500 hover:text-slate-700">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${PROJECT_STATUS_COLORS[project.status]}`}>
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>
            <p className="text-slate-500">
              {project.address.street}, {project.address.postalCode} {project.address.city}
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handleExport}>
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Exporteren
            </Button>
            <Link to={`/projects/${id}/edit`}>
              <Button variant="secondary">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Bewerken
              </Button>
            </Link>
          </div>
        </div>

        {/* Project Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Customer Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-base font-medium text-slate-500 mb-4">Klant</h2>
            <div className="space-y-2">
              <p className="font-medium text-slate-900">{project.customer.name}</p>
              {project.customer.email && (
                <p className="text-sm text-slate-600">{project.customer.email}</p>
              )}
              {project.customer.phone && (
                <p className="text-sm text-slate-600">{project.customer.phone}</p>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-base font-medium text-slate-500 mb-4">Datums</h2>
            <div className="space-y-2">
              <p className="text-sm">
                <span className="text-slate-500">Start:</span>{' '}
                <span className="font-medium text-slate-900">{formatDate(project.startDate)}</span>
              </p>
              <p className="text-sm">
                <span className="text-slate-500">Eind:</span>{' '}
                <span className="font-medium text-slate-900">{project.endDate ? formatDate(project.endDate) : '-'}</span>
              </p>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-base font-medium text-slate-500 mb-4">Financieel overzicht meer/minder-werk</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Omzet:</span>
                <span className="font-medium text-green-600">{formatCurrency(projectTotal.meerwerk)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Kosten:</span>
                <span className="font-medium text-red-600">{formatCurrency(projectTotal.minderwerk)}</span>
              </div>
              <div className="border-t border-slate-200 pt-2 mt-2">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-900">Winst:</span>
                  <span className={`font-bold ${projectTotal.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(projectTotal.netBalance)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Spec Sheets */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Specificatiebladen</h2>
            <Link to={`/projects/${id}/specsheets/new`}>
              <Button size="sm">
                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Nieuw Specificatieblad
              </Button>
            </Link>
          </div>

          {specSheets.length === 0 ? (
            <div className="p-12 text-center">
              <svg className="w-12 h-12 text-slate-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-slate-500 mb-4">Nog geen specificatiebladen aangemaakt.</p>
              <Link to={`/projects/${id}/specsheets/new`}>
                <Button>Eerste specificatieblad aanmaken</Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {specSheets.map(sheet => (
                <SpecSheetRow
                  key={sheet.id}
                  sheet={sheet}
                  onDelete={() => {
                    setSheetToDelete(sheet);
                    setShowDeleteModal(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSheetToDelete(null);
        }}
        title="Specificatieblad Verwijderen"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-slate-600">
            Weet u zeker dat u dit specificatieblad wilt verwijderen?
          </p>
          {sheetToDelete && (
            <p className="text-sm text-slate-500">
              "{sheetToDelete.header.projectNummer}" - {formatCurrency(sheetToDelete.totals.kostenTotaal)}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => {
              setShowDeleteModal(false);
              setSheetToDelete(null);
            }}>
              Annuleren
            </Button>
            <Button variant="danger" onClick={handleDeleteSheet} isLoading={isDeleting}>
              Verwijderen
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
};

// Spec Sheet Row Component
interface SpecSheetRowProps {
  sheet: SpecSheet;
  onDelete: () => void;
}

const SpecSheetRow = ({ sheet, onDelete }: SpecSheetRowProps) => {
  return (
    <Link to={`/projects/${sheet.projectId}/specsheets/${sheet.id}`} className="block">
      <div className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-900">{sheet.header.specSheetNumber}. {sheet.header.omschrijving}</span>
            <span className={`px-2 py-0.5 rounded text-xs font-medium border ${AKKOORD_COLORS[sheet.header.akkoord]}`}>
              {AKKOORD_LABELS[sheet.header.akkoord]}
            </span>
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
              {sheet.header.discipline}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">{sheet.header.bouwdeel}</p>
          <p className="mt-1 text-xs text-slate-500">
            {sheet.workItems.length} werkzaamheden • Laatste update: {formatDate(sheet.updatedAt)}
          </p>
        </div>
        <div className="flex items-center gap-4 ml-4">
          <div className="text-right">
            <div className="text-sm font-medium text-slate-900">{formatCurrency(sheet.totals.kostenTotaal)}</div>
            <div className="text-xs text-green-600">Winst: {formatCurrency(sheet.totals.winst)}</div>
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              onDelete();
            }}
            className="text-slate-400 hover:text-red-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </Link>
  );
};
