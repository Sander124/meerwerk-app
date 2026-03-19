import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Modal, Tabs } from '../components/common';
import { formatCurrency, formatDate } from '../lib/validation';
import { exportProjectToJSON, downloadJSON, generateFilename } from '../lib/storage';
import {
  PROJECT_STATUS_LABELS,
  PROJECT_STATUS_COLORS,
  AKKOORD_LABELS,
  AKKOORD_COLORS
} from '../types';
import type { AkkoordStatus } from '../types';
import { calculateProjectTotal } from '../lib/calculations'; // Keep for FinancialTab
import type { SpecSheet, Project } from '../types';

export const ProjectView = () => {
  const { id } = useParams();
  const { getProject, getSpecSheetsForProject, getWorkItemsForProject, deleteSpecSheet } = useApp();

  const project = id ? getProject(id) : undefined;
  const specSheets = id ? getSpecSheetsForProject(id) : [];
  const workItems = id ? getWorkItemsForProject(id) : [];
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

        {/* Tabs */}
        <Tabs
          tabs={[
            {
              id: 'info',
              label: 'Project Informatie',
              content: <ProjectInfoTab project={project} />
            },
            {
              id: 'finance',
              label: 'Financieel',
              content: <FinancialTab project={project} specSheets={specSheets} projectId={id!} />
            },
            {
              id: 'specs',
              label: 'Specificaties',
              content: <SpecificationsTab specSheets={specSheets} projectId={id!} onDeleteSpecSheet={(sheet) => {
                setSheetToDelete(sheet);
                setShowDeleteModal(true);
              }} />
            }
          ]}
          defaultTab="info"
        />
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

// Tab Components
interface ProjectInfoTabProps {
  project: Project;
}

const ProjectInfoTab = ({ project }: ProjectInfoTabProps) => {
  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-2">{project.name}</h2>
            <p className="text-slate-300">Projectnummer: {project.projectNummer}</p>
          </div>
          <div className="text-right">
            <span className={`inline-block px-4 py-2 rounded-lg text-sm font-semibold ${PROJECT_STATUS_COLORS[project.status]}`}>
              {PROJECT_STATUS_LABELS[project.status]}
            </span>
            
          </div>
        </div>
      </div>

      {/* Main Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer & Address */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">Klant & Locatie</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Klant</p>
              <p className="font-bold text-slate-900 text-lg">{project.customer.name}</p>
              {project.customer.email && (
                <p className="text-sm text-slate-600">{project.customer.email}</p>
              )}
              {project.customer.phone && (
                <p className="text-sm text-slate-600">{project.customer.phone}</p>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Project Adres</p>
              <p className="font-medium text-slate-900">{project.address.street}</p>
              <p className="font-medium text-slate-900">{project.address.postalCode} {project.address.city}</p>
            </div>
          </div>
        </div>

        {/* Team Members */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">Project Team</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Bedrijfsleider</p>
              <p className="font-semibold text-slate-900">{project.bedrijfsleider || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Uitvoerder</p>
              <p className="font-semibold text-slate-900">{project.uitvoerder || '-'}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Werkvoorbereider</p>
              <p className="font-semibold text-slate-900">{project.werkvoorbereider || '-'}</p>
            </div>
          </div>
        </div>

        {/* Timeline & Category */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-200 pb-2">Planning & Categorie</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Startdatum</p>
              <p className="font-bold text-slate-900 text-lg">{formatDate(project.startDate)}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Einddatum</p>
              <p className="font-bold text-slate-900 text-lg">{project.endDate ? formatDate(project.endDate) : 'Niet bepaald'}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Project Categorie</p>
              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                {project.category}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface FinancialTabProps {
  project: Project;
  specSheets: SpecSheet[];
  projectId: string;
}

const FinancialTab = ({ project, specSheets, projectId }: FinancialTabProps) => {
  const [selectedAkkoord, setSelectedAkkoord] = useState<AkkoordStatus | 'all'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Filter spec sheets based on selected criteria
  const filteredSpecSheets = specSheets.filter(sheet => {
    const matchesAkkoord = selectedAkkoord === 'all' || sheet.header.akkoord === selectedAkkoord;
    const sheetDate = new Date(sheet.createdAt);
    const matchesStartDate = !startDate || sheetDate >= new Date(startDate);
    const matchesEndDate = !endDate || sheetDate <= new Date(endDate);
    return matchesAkkoord && matchesStartDate && matchesEndDate;
  });

  // Calculate financial data for filtered sheets
  const projectTotal = calculateProjectTotal(filteredSpecSheets, projectId);

  // Enhanced chart data with filtering
  const chartData = filteredSpecSheets
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((sheet, index) => ({
      date: new Date(sheet.createdAt),
      cumulative: filteredSpecSheets.slice(0, index + 1).reduce((sum, s) => sum + s.totals.winst, 0),
      sheet: sheet
    }));

  const akkoordOptions: (AkkoordStatus | 'all')[] = ['all', 'JA', 'NTB', 'NEE'];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* Left Side: Financial Overview */}
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-center text-slate-900">Financieel Overzicht</h3>
            <p className="text-sm text-center text-slate-500 mt-1">{project.name}</p>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-600 font-medium">Meerwerk</span>
              <span className="text-lg font-bold text-green-600">{formatCurrency(projectTotal.meerwerk)}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-600 font-medium">Minderwerk</span>
              <span className="text-lg font-bold text-red-600">{formatCurrency(projectTotal.minderwerk)}</span>
            </div>
            <div className="border-t-2 border-slate-300 pt-3 mt-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-900 font-bold text-lg">Netto Resultaat</span>
                <span className={`text-xl font-bold ${projectTotal.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(projectTotal.netBalance)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-6 border-t border-slate-200">
            <div className="text-center">
              <div className="text-3xl font-bold text-slate-900 mb-3">
                {projectTotal.netBalance >= 0 ? 'WINST' : 'VERLIES'}
              </div>
              <div className={`text-4xl font-bold ${projectTotal.netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(Math.abs(projectTotal.netBalance))}
              </div>
              <div className="text-sm text-slate-500 mt-2">
                {filteredSpecSheets.length} specificatiebladen
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side: Chart with Filters */}
      <div className="space-y-6">
        {/* Filters */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Filters</h3>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Akkoord Status</label>
              <select
                value={selectedAkkoord}
                onChange={(e) => setSelectedAkkoord(e.target.value as AkkoordStatus | 'all')}
                className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Alle akkoorden</option>
                {akkoordOptions.filter(opt => opt !== 'all').map(status => (
                  <option key={status} value={status}>
                    {AKKOORD_LABELS[status as AkkoordStatus]}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vanaf datum</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tot datum</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full border border-slate-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
          <div className="mt-4 text-sm text-slate-600 text-center">
            {filteredSpecSheets.length} van {specSheets.length} specificatiebladen geselecteerd
          </div>
        </div>

        {/* Enhanced Chart Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Financiële Ontwikkeling</h3>
          <div className="w-full bg-gradient-to-br from-slate-50 to-white rounded-lg p-4" style={{ height: '400px' }}>
            <FinancialChart data={chartData} />
          </div>
        </div>
      </div>
    </div>
  );
};

interface SpecificationsTabProps {
  specSheets: SpecSheet[];
  projectId: string;
  onDeleteSpecSheet: (sheet: SpecSheet) => void;
}

const SpecificationsTab = ({ specSheets, projectId, onDeleteSpecSheet }: SpecificationsTabProps) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Specificatiebladen</h2>
        <Link to={`/projects/${projectId}/specsheets/new`}>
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
          <Link to={`/projects/${projectId}/specsheets/new`}>
            <Button>Eerste specificatieblad aanmaken</Button>
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {specSheets.map(sheet => (
            <SpecSheetRow
              key={sheet.id}
              sheet={sheet}
              onDelete={() => onDeleteSpecSheet(sheet)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Financial Chart Component
interface ChartDataPoint {
  date: Date;
  cumulative: number;
  sheet: SpecSheet;
}

interface FinancialChartProps {
  data: ChartDataPoint[];
}

const FinancialChart = ({ data }: FinancialChartProps) => {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-slate-500">
          <svg className="w-16 h-16 mx-auto mb-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p>Geen data beschikbaar</p>
          <p className="text-sm">Voeg specificatiebladen toe om de financiële ontwikkeling te zien</p>
        </div>
      </div>
    );
  }

  const values = data.map(d => d.cumulative);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const range = maxValue - minValue || 1;

  const width = 600;
  const height = 350;
  const padding = 80;

  const chartWidth = width - 2 * padding;
  const chartHeight = height - 2 * padding;

  // Generate Y-axis labels
  const yAxisLabels = [];
  const numYLabels = 5;
  for (let i = 0; i <= numYLabels; i++) {
    const value = minValue + (range * i) / numYLabels;
    yAxisLabels.push({
      value,
      y: height - padding - (chartHeight * i) / numYLabels
    });
  }

  // Create gradient for the line
  const gradientId = `gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="relative w-full h-full">
      <svg width={width} height={height} className="w-full h-full" viewBox={`0 0 ${width} ${height}`}>
        {/* Gradient definition */}
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
          </linearGradient>

          {/* Shadow filter */}
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.1"/>
          </filter>

          {/* Grid pattern */}
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#f8fafc" strokeWidth="1"/>
          </pattern>
        </defs>

        {/* Background with subtle grid */}
        <rect width="100%" height="100%" fill="url(#grid)" rx="8" />

        {/* Chart area background */}
        <rect
          x={padding - 10}
          y={padding - 10}
          width={chartWidth + 20}
          height={chartHeight + 20}
          fill="#ffffff"
          stroke="#e2e8f0"
          strokeWidth="1"
          rx="4"
        />

        {/* Y-axis */}
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#64748b" strokeWidth="2" />
        {yAxisLabels.map((label, index) => (
          <g key={index}>
            <line
              x1={padding - 8}
              y1={label.y}
              x2={padding}
              y2={label.y}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
            <text
              x={padding - 15}
              y={label.y + 4}
              textAnchor="end"
              fontSize="11"
              fill="#64748b"
              fontWeight="500"
            >
              €{label.value.toLocaleString()}
            </text>
          </g>
        ))}

        {/* X-axis */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#64748b" strokeWidth="2" />

        {/* X-axis labels */}
        {data.map((point, index) => {
          const x = padding + (index / (data.length - 1)) * chartWidth;
          const date = point.date.toLocaleDateString('nl-NL', { month: 'short', day: 'numeric' });
          return (
            <g key={index}>
              <line
                x1={x}
                y1={height - padding}
                x2={x}
                y2={height - padding + 8}
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              <text
                x={x}
                y={height - padding + 22}
                textAnchor="middle"
                fontSize="10"
                fill="#64748b"
                fontWeight="500"
              >
                {date}
              </text>
            </g>
          );
        })}

        {/* Axis labels */}
        <text
          x={padding + chartWidth / 2}
          y={height - 25}
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#374151"
        >
          Tijdlijn
        </text>
        <text
          x={25}
          y={padding + chartHeight / 2}
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#374151"
          transform={`rotate(-90, 25, ${padding + chartHeight / 2})`}
        >
          Cumulatieve Winst (€)
        </text>

        {/* Area under the line */}
        <path
          d={`M ${padding} ${height - padding} ${data.map((point, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = height - padding - ((point.cumulative - minValue) / range) * chartHeight;
            return `L ${x} ${y}`;
          }).join(' ')} L ${width - padding} ${height - padding} Z`}
          fill={`url(#${gradientId})`}
          fillOpacity="0.1"
        />

        {/* Line with gradient */}
        <polyline
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#shadow)"
          points={data.map((point, index) => {
            const x = padding + (index / (data.length - 1)) * chartWidth;
            const y = height - padding - ((point.cumulative - minValue) / range) * chartHeight;
            return `${x},${y}`;
          }).join(' ')}
        />

        {/* Points with enhanced styling */}
        {data.map((point, index) => {
          const x = padding + (index / (data.length - 1)) * chartWidth;
          const y = height - padding - ((point.cumulative - minValue) / range) * chartHeight;
          const isHovered = hoveredPoint === index;

          return (
            <g key={index}>
              {/* Outer glow circle */}
              <circle
                cx={x}
                cy={y}
                r={isHovered ? "10" : "0"}
                fill={`url(#${gradientId})`}
                fillOpacity="0.2"
                style={{ transition: 'r 0.2s ease' }}
              />
              {/* Main point */}
              <circle
                cx={x}
                cy={y}
                r={isHovered ? "7" : "5"}
                fill="#ffffff"
                stroke={`url(#${gradientId})`}
                strokeWidth="3"
                style={{
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  filter: isHovered ? 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.5))' : 'none'
                }}
                onMouseEnter={() => setHoveredPoint(index)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
              {/* Inner accent */}
              <circle
                cx={x}
                cy={y}
                r="2"
                fill={`url(#${gradientId})`}
                style={{ pointerEvents: 'none' }}
              />
            </g>
          );
        })}
      </svg>

      {/* Enhanced Tooltip */}
      {hoveredPoint !== null && data[hoveredPoint] && (
        <div
          className="absolute bg-white border-2 border-slate-200 rounded-xl shadow-xl pointer-events-none z-10 p-4 max-w-sm"
          style={{
            left: `${Math.max(20, Math.min(width - 280, padding + (hoveredPoint / (data.length - 1)) * chartWidth - 140))}px`,
            top: `${Math.max(20, height - padding - ((data[hoveredPoint].cumulative - minValue) / range) * chartHeight - 120)}px`,
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}
        >
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-blue-500 to-green-500 mt-2"></div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-slate-900 text-sm mb-1">
                {data[hoveredPoint].sheet.header.omschrijving}
              </div>
              <div className="text-xs text-slate-600 mb-2">
                {data[hoveredPoint].date.toLocaleDateString('nl-NL', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">Cumulatieve Winst:</span>
                <span className={`text-sm font-bold ${data[hoveredPoint].cumulative >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  €{data[hoveredPoint].cumulative.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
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
