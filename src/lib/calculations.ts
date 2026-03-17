import type { Project, SpecSheet, DashboardStats, ProjectStatus, SpecSheetTotals } from '../types';

// Calculate spec sheet totals from work items
export const calculateSpecSheetTotals = (workItems: any[]): SpecSheetTotals => {
  // Calculate category totals from work items: sum(aantal * inkoopprijs_per_category)
  const categoryTotals: Record<string, number> = {};

  // Calculate omzet (turnover) and total ak amount
  let omzet = 0;
  let totalAkBedrag = 0;

  workItems.forEach(item => {
    const aantal = Number(item.aantal || 0);
    const prijsPerEhd = Number(item.prijsPerEhd || 0);
    const itemOmzet = aantal * prijsPerEhd;
    omzet += itemOmzet;

    const akPercentage = Number(item.ak || 15);
    totalAkBedrag += itemOmzet * (akPercentage / 100);

    Object.entries(item.categorieen || {}).forEach(([category, inkoopprijs]) => {
      const price = Number(inkoopprijs || 0);
      categoryTotals[category] = (categoryTotals[category] || 0) + (aantal * price);
    });
  });

  // Map to total fields
  const kosten = categoryTotals['Materiaal MS W/P'] || 0 +
                 categoryTotals['Arbeid MS W/P'] || 0 +
                 categoryTotals['Afwerken MS'] || 0 +
                 categoryTotals['Materiaal Systeemplafonds'] || 0 +
                 categoryTotals['Arbeid Systeemplafonds'] || 0 +
                 categoryTotals['Transport'] || 0 +
                 categoryTotals['Stucwerk'] || 0 +
                 categoryTotals['Schilderwerk'] || 0 +
                 categoryTotals['Tegelwerk'] || 0 +
                 categoryTotals['Brandpreventie'] || 0 +
                 categoryTotals['Timmerwerk'] || 0 +
                 categoryTotals['Vloeren'] || 0 +
                 categoryTotals['Overige'] || 0 +
                 categoryTotals['Overige2'] || 0 +
                 categoryTotals['Overige3'] || 0;

  const kostenTotaal = kosten;
  const winst = omzet - kostenTotaal - totalAkBedrag;
  const winstPercentage = omzet > 0 ? (winst / omzet) * 100 : 0;

  return {
    materiaalMsWp: categoryTotals['Materiaal MS W/P'] || 0,
    arbeidMsWp: categoryTotals['Arbeid MS W/P'] || 0,
    afwerkenMs: categoryTotals['Afwerken MS'] || 0,
    materiaalSysteemplafonds: categoryTotals['Materiaal Systeemplafonds'] || 0,
    arbeidSysteemplafonds: categoryTotals['Arbeid Systeemplafonds'] || 0,
    transport: categoryTotals['Transport'] || 0,
    stucwerk: categoryTotals['Stucwerk'] || 0,
    schilderwerk: categoryTotals['Schilderwerk'] || 0,
    tegelwerk: categoryTotals['Tegelwerk'] || 0,
    brandpreventie: categoryTotals['Brandpreventie'] || 0,
    timmerwerk: categoryTotals['Timmerwerk'] || 0,
    vloeren: categoryTotals['Vloeren'] || 0,
    overige: categoryTotals['Overige'] || 0,
    overige2: categoryTotals['Overige2'] || 0,
    overige3: categoryTotals['Overige3'] || 0,
    kosten,
    omzet,
    ak: 0, // Not used anymore, per-item ak
    kostenTotaal,
    winst,
    winstPercentage
  };
};

// Calculate dashboard statistics from spec sheets
export const calculateDashboardStats = (
  projects: Project[],
  specSheets: SpecSheet[]
): DashboardStats => {
  // Calculate totals from all spec sheets
  let totalMeerwerk = 0;
  let totalMinderwerk = 0;

  specSheets.forEach(sheet => {
    // For simplicity, we're treating all spec sheets as meerwerk
    // In a real implementation, you'd have a meerwerk/minderwerk flag in the spec sheet
    totalMeerwerk += sheet.totals.kostenTotaal;
  });

  // Count projects by status
  const projectsByStatus: Record<ProjectStatus, number> = {
    planning: 0,
    in_progress: 0,
    completed: 0,
    on_hold: 0
  };

  projects.forEach(project => {
    projectsByStatus[project.status]++;
  });

  return {
    totalProjects: projects.length,
    totalSpecSheets: specSheets.length,
    totalMeerwerk,
    totalMinderwerk,
    netBalance: totalMeerwerk - totalMinderwerk,
    projectsByStatus
  };
};

// Sort projects by various criteria
export const sortProjects = (
  projects: Project[],
  sortBy: 'name' | 'startDate' | 'endDate' | 'status' | 'createdAt' | 'projectNummer',
  order: 'asc' | 'desc' = 'asc'
): Project[] => {
  const sorted = [...projects].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'projectNummer':
        comparison = a.projectNummer.localeCompare(b.projectNummer);
        break;
      case 'startDate':
        comparison = new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
        break;
      case 'endDate':
        comparison = new Date(a.endDate || '9999').getTime() - new Date(b.endDate || '9999').getTime();
        break;
      case 'status':
        comparison = a.status.localeCompare(b.status);
        break;
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }

    return order === 'asc' ? comparison : -comparison;
  });

  return sorted;
};

// Filter projects by status
export const filterProjectsByStatus = (
  projects: Project[],
  status: ProjectStatus | 'all'
): Project[] => {
  if (status === 'all') return projects;
  return projects.filter(project => project.status === status);
};

// Search projects by name, customer, or project number
export const searchProjects = (
  projects: Project[],
  query: string
): Project[] => {
  if (!query.trim()) return projects;

  const lowerQuery = query.toLowerCase();
  return projects.filter(project =>
    project.name.toLowerCase().includes(lowerQuery) ||
    project.customer.name.toLowerCase().includes(lowerQuery) ||
    project.address.city.toLowerCase().includes(lowerQuery) ||
    project.projectNummer.toLowerCase().includes(lowerQuery)
  );
};

// Get spec sheets for a project
export const getSpecSheetsForProject = (
  specSheets: SpecSheet[],
  projectId: string
): SpecSheet[] => {
  return specSheets.filter(sheet => sheet.projectId === projectId);
};

// Calculate total costs for a project from its spec sheets
export const calculateProjectTotal = (
  specSheets: SpecSheet[],
  projectId: string
): { meerwerk: number; minderwerk: number; netBalance: number } => {
  const projectSheets = getSpecSheetsForProject(specSheets, projectId);

  let meerwerk = 0;
  let minderwerk = 0;

  projectSheets.forEach(sheet => {
    // For simplicity, treating all as meerwerk
    // In practice, you'd have a type field in the spec sheet
    meerwerk += sheet.totals.kostenTotaal;
  });

  return {
    meerwerk,
    minderwerk,
    netBalance: meerwerk - minderwerk
  };
};
