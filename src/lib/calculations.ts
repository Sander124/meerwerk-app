import type { Project, SpecSheet, DashboardStats, ProjectStatus, SpecSheetTotals } from '../types';

export const calculateSpecSheetTotals = (workItems: any[]): SpecSheetTotals => {
  const categoryTotals: Record<string, number> = {};
  let omzet      = 0;
  let akBedrag   = 0;   // sum of (itemOmzet × ak%)

  workItems.forEach(item => {
    const aantal     = Number(item.aantal     || 0);
    const prijsPerEhd = Number(item.prijsPerEhd || 0);
    const itemOmzet  = aantal * prijsPerEhd;
    omzet    += itemOmzet;
    akBedrag += itemOmzet * (Number(item.ak || 15) / 100);

    // Category values are UNIT prices (per ehd). Total = aantal × unitPrice.
    Object.entries(item.categorieen || {}).forEach(([cat, unitPrice]) => {
      const price = Number(unitPrice || 0);
      if (price !== 0) {
        categoryTotals[cat] = (categoryTotals[cat] || 0) + (aantal * price);
      }
    });
  });

  // Inkoopkosten = sum of all category totals (must wrap each term in parens — operator precedence!)
  const kosten =
    (categoryTotals['Materiaal MS W/P']          || 0) +
    (categoryTotals['Arbeid MS W/P']             || 0) +
    (categoryTotals['Afwerken MS']               || 0) +
    (categoryTotals['Materiaal Systeemplafonds'] || 0) +
    (categoryTotals['Arbeid Systeemplafonds']    || 0) +
    (categoryTotals['Transport']                 || 0) +
    (categoryTotals['Stucwerk']                  || 0) +
    (categoryTotals['Schilderwerk']              || 0) +
    (categoryTotals['Tegelwerk']                 || 0) +
    (categoryTotals['Brandpreventie']            || 0) +
    (categoryTotals['Timmerwerk']                || 0) +
    (categoryTotals['Vloeren']                   || 0) +
    (categoryTotals['Overige']                   || 0) +
    (categoryTotals['Overige2']                  || 0) +
    (categoryTotals['Overige3']                  || 0);

  // Totale kosten = inkoopkosten + AK-opslag
  const kostenTotaal   = kosten + akBedrag;
  const winst          = omzet - kostenTotaal;
  const winstPercentage = omzet > 0 ? (winst / omzet) * 100 : 0;

  return {
    materiaalMsWp:             categoryTotals['Materiaal MS W/P']          || 0,
    arbeidMsWp:                categoryTotals['Arbeid MS W/P']             || 0,
    afwerkenMs:                categoryTotals['Afwerken MS']               || 0,
    materiaalSysteemplafonds:  categoryTotals['Materiaal Systeemplafonds'] || 0,
    arbeidSysteemplafonds:     categoryTotals['Arbeid Systeemplafonds']    || 0,
    transport:                 categoryTotals['Transport']                 || 0,
    stucwerk:                  categoryTotals['Stucwerk']                  || 0,
    schilderwerk:              categoryTotals['Schilderwerk']              || 0,
    tegelwerk:                 categoryTotals['Tegelwerk']                 || 0,
    brandpreventie:            categoryTotals['Brandpreventie']            || 0,
    timmerwerk:                categoryTotals['Timmerwerk']                || 0,
    vloeren:                   categoryTotals['Vloeren']                   || 0,
    overige:                   categoryTotals['Overige']                   || 0,
    overige2:                  categoryTotals['Overige2']                  || 0,
    overige3:                  categoryTotals['Overige3']                  || 0,
    kosten,         // inkoopkosten excl. AK
    omzet,
    ak: 0,          // deprecated — per-item AK now used
    akBedrag,       // total AK amount
    kostenTotaal,   // inkoopkosten + AK
    winst,
    winstPercentage,
  };
};

export const calculateDashboardStats = (
  projects: Project[],
  specSheets: SpecSheet[]
): DashboardStats => {
  let totalMeerwerk = 0;
  specSheets.forEach(s => { totalMeerwerk += s.totals.kostenTotaal; });

  const projectsByStatus: Record<ProjectStatus, number> = {
    planning: 0, in_progress: 0, completed: 0, on_hold: 0,
  };
  projects.forEach(p => { projectsByStatus[p.status]++; });

  return {
    totalProjects: projects.length,
    totalSpecSheets: specSheets.length,
    totalMeerwerk,
    totalMinderwerk: 0,
    netBalance: totalMeerwerk,
    projectsByStatus,
  };
};

export const sortProjects = (
  projects: Project[],
  sortBy: 'name' | 'startDate' | 'endDate' | 'status' | 'createdAt' | 'projectNummer',
  order: 'asc' | 'desc' = 'asc'
): Project[] =>
  [...projects].sort((a, b) => {
    let cmp = 0;
    switch (sortBy) {
      case 'name':          cmp = a.name.localeCompare(b.name); break;
      case 'projectNummer': cmp = a.projectNummer.localeCompare(b.projectNummer); break;
      case 'startDate':     cmp = +new Date(a.startDate) - +new Date(b.startDate); break;
      case 'endDate':       cmp = +new Date(a.endDate || '9999') - +new Date(b.endDate || '9999'); break;
      case 'status':        cmp = a.status.localeCompare(b.status); break;
      case 'createdAt':     cmp = +new Date(a.createdAt) - +new Date(b.createdAt); break;
    }
    return order === 'asc' ? cmp : -cmp;
  });

export const filterProjectsByStatus = (projects: Project[], status: ProjectStatus | 'all') =>
  status === 'all' ? projects : projects.filter(p => p.status === status);

export const searchProjects = (projects: Project[], query: string) => {
  if (!query.trim()) return projects;
  const q = query.toLowerCase();
  return projects.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.customer.name.toLowerCase().includes(q) ||
    p.address.city.toLowerCase().includes(q) ||
    p.projectNummer.toLowerCase().includes(q)
  );
};

export const getSpecSheetsForProject = (specSheets: SpecSheet[], projectId: string) =>
  specSheets.filter(s => s.projectId === projectId);

export const calculateProjectTotal = (specSheets: SpecSheet[], projectId: string) => {
  const sheets = getSpecSheetsForProject(specSheets, projectId);
  const meerwerk = sheets.reduce((sum, s) => sum + s.totals.kostenTotaal, 0);
  return { meerwerk, minderwerk: 0, netBalance: meerwerk };
};
