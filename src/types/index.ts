// Discipline Types
export type Discipline =
  | 'Brandpreventie'
  | 'Schilderwerk'
  | 'Stucwerk'
  | 'Tegelwerk'
  | 'Timmerwerk';

// Akkoord Status Type
export type AkkoordStatus = 'JA' | 'NTB' | 'NEE';

// Project Status Types
export type ProjectStatus = 'planning' | 'in_progress' | 'completed' | 'on_hold';

// Project Category Types
export type ProjectCategory = 'Mutatie' | 'Renovatie' | 'Specials' | 'Woningbouw' | 'Utiliteit' | 'Anders';

// Customer Information
export interface Customer {
  name: string;
  email: string;
  phone: string;
}

// Address Information
export interface Address {
  street: string;
  postalCode: string;
  city: string;
}

// Project Model
export interface Project {
  id: string;
  name: string;
  customer: Customer;
  address: Address;
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  projectNummer: string;    // Added for reference
  category: ProjectCategory;
  bedrijfsleider: string;
  uitvoerder: string;
  werkvoorbereider: string;
  createdAt: string;
  updatedAt: string;
}

// Specification Sheet Header
export interface SpecSheetHeader {
  opdrachtgever: string;    // Client name
  bouwdeel: string;         // Construction part
  project: string;          // Project name (from parent project)
  verdieping: string;       // Floor/level
  projectNummer: string;    // Project number (important - searchable)
  specSheetNumber: number;  // Specification sheet number (sequential from 1)
  omschrijving: string;     // Description/title of the specification (required)
  datumUitvoering: string;  // Execution date
  datum: string;           // Date
  datumGemeld: string;     // Reported date
  discipline: Discipline;  // Discipline
  datumVerstrekt: string;  // Provided date
  akkoord: AkkoordStatus;  // Agreement status (JA/NTB/NEE)
  ak: number;              // AK percentage (default 15%)
}

// Work Item within Spec Sheet
export interface SpecWorkItem {
  id: string;
  item: string;             // Item identifier
  omschrijving: string;     // Description
  opmerking: string;        // Note
  aantal: number;           // #
  ehd: string;             // Unit
  prijsPerEhd: number;      // Price per unit
  prijsTotaal: number;      // Total price (calculated: aantal * prijsPerEhd)
  inkoopprijs: number;      // Turnover (omzet)
  ak: number;               // AK percentage for this item
  categorieen: Record<string, number>; // Dynamic categories with prices
}

// Specification Sheet Totals
export interface SpecSheetTotals {
  materiaalMsWp: number;           // Material MS W/P
  arbeidMsWp: number;              // Labor MS W/P
  afwerkenMs: number;              // Finishing MS
  materiaalSysteemplafonds: number; // Material System ceilings
  arbeidSysteemplafonds: number;    // Labor System ceilings
  transport: number;               // Transport
  stucwerk: number;                // Plastering
  schilderwerk: number;            // Painting
  tegelwerk: number;               // Tiling
  brandpreventie: number;          // Fire prevention
  timmerwerk: number;              // Carpentry
  vloeren: number;                 // Floors
  overige: number;                 // Other
  overige2: number;                // Other 2
  overige3: number;                // Other 3
  kosten: number;                  // Costs
  omzet: number;                   // Turnover (total price)
  ak: number;                      // AK percentage (default 15%)
  kostenTotaal: number;            // Total costs
  winst: number;                   // Profit
  winstPercentage: number;         // Profit percentage
}

// Specification Sheet Model
export interface SpecSheet {
  id: string;
  projectId: string;
  header: SpecSheetHeader;
  workItems: SpecWorkItem[];
  totals: SpecSheetTotals;
  createdAt: string;
  updatedAt: string;
}

// Overall Dashboard Stats
export interface DashboardStats {
  totalProjects: number;
  totalSpecSheets: number;
  totalMeerwerk: number;
  totalMinderwerk: number;
  netBalance: number;
  projectsByStatus: Record<ProjectStatus, number>;
}

// Form Data Types
export interface ProjectFormData {
  name: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  address: {
    street: string;
    postalCode: string;
    city: string;
  };
  startDate: string;
  endDate: string;
  status: ProjectStatus;
  projectNummer: string;
  category: ProjectCategory;
  bedrijfsleider: string;
  uitvoerder: string;
  werkvoorbereider: string;
}

export interface SpecSheetFormData {
  header: SpecSheetHeader;
  workItems: Omit<SpecWorkItem, 'id'>[];
}

export interface SpecWorkItemFormData {
  item: string;
  omschrijving: string;
  opmerking: string;
  aantal: string;
  ehd: string;
  prijsPerEhd: string;
  inkoopprijs: string;
  ak: string;
  categorieen: Record<string, string>;
}

// Legacy types (for backward compatibility during transition)
export interface WorkItem {
  id: string;
  projectId: string;
  type: 'meerwerk' | 'minderwerk';
  description: string;
  amount: number;
  category: 'afwerking' | 'installatie' | 'constructie' | 'materialen' | 'arbeid' | 'overig';
  specificationRef?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkItemFormData {
  type: string;
  description: string;
  amount: string;
  category: string;
  specificationRef: string;
}

export type WorkItemType = 'meerwerk' | 'minderwerk';
export type WorkCategory = 'afwerking' | 'installatie' | 'constructie' | 'materialen' | 'arbeid' | 'overig';

// Legacy label mappings
export const WORK_ITEM_TYPE_LABELS: Record<WorkItemType, string> = {
  meerwerk: 'Meerwerk',
  minderwerk: 'Minderwerk'
};

export const WORK_ITEM_TYPE_COLORS: Record<WorkItemType, string> = {
  meerwerk: 'bg-green-100 text-green-800',
  minderwerk: 'bg-red-100 text-red-800'
};

export const WORK_CATEGORY_LABELS: Record<WorkCategory, string> = {
  afwerking: 'Afwerking',
  installatie: 'Installatie',
  constructie: 'Constructie',
  materialen: 'Materialen',
  arbeid: 'Arbeid',
  overig: 'Overig'
};

// Available Categories for Work Items
export const WORK_ITEM_CATEGORIES = [
  'Materiaal MS W/P',
  'Arbeid MS W/P',
  'Afwerken MS',
  'Materiaal Systeemplafonds',
  'Arbeid Systeemplafonds',
  'Transport',
  'Stucwerk',
  'Schilderwerk',
  'Tegelwerk',
  'Brandpreventie',
  'Timmerwerk',
  'Vloeren',
  'Overige',
  'Overige2',
  'Overige3'
] as const;

export type WorkItemCategory = typeof WORK_ITEM_CATEGORIES[number];

// Discipline Options
export const DISCIPLINE_OPTIONS: Discipline[] = [
  'Brandpreventie',
  'Schilderwerk',
  'Stucwerk',
  'Tegelwerk',
  'Timmerwerk'
];

// Validation Error Type
export interface ValidationError {
  field: string;
  message: string;
}

// Storage Types
export interface StorageData {
  projects: Project[];
  specSheets: SpecSheet[];
  workItems: WorkItem[];
}

// Export Data Type
export interface ExportData {
  version: string;
  exportedAt: string;
  projects: Project[];
  specSheets: SpecSheet[];
  workItems: WorkItem[];
}

// Status Label Mapping
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planning',
  in_progress: 'In uitvoering',
  completed: 'Afgerond',
  on_hold: 'On hold'
};

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  planning: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  on_hold: 'bg-orange-100 text-orange-800'
};

// Discipline Label Mapping
export const DISCIPLINE_LABELS: Record<Discipline, string> = {
  Brandpreventie: 'Brandpreventie',
  Schilderwerk: 'Schilderwerk',
  Stucwerk: 'Stucwerk',
  Tegelwerk: 'Tegelwerk',
  Timmerwerk: 'Timmerwerk'
};

// Akkoord Status Labels
export const AKKOORD_LABELS: Record<AkkoordStatus, string> = {
  JA: 'JA',
  NTB: 'NTB',
  NEE: 'NEE'
};

export const AKKOORD_COLORS: Record<AkkoordStatus, string> = {
  JA: 'bg-green-100 text-green-800 border-green-200',
  NTB: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  NEE: 'bg-red-100 text-red-800 border-red-200'
};
