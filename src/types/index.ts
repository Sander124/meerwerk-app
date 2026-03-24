// Discipline Types
export type Discipline =
  | 'Brandpreventie'
  | 'Schilderwerk'
  | 'Stucwerk'
  | 'Tegelwerk'
  | 'Timmerwerk';

// Project Status Types
export type ProjectStatus = 'planning' | 'in_progress' | 'completed' | 'on_hold';

// Akkoord Status — approval state of a spec sheet
export type AkkoordStatus = 'JA' | 'NTB' | 'NEE';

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
  projectNummer: string;
  createdAt: string;
  updatedAt: string;
}

// Specification Sheet Header
export interface SpecSheetHeader {
  opdrachtgever: string;      // Client name
  bouwdeel: string;           // Construction part
  project: string;            // Project name (from parent project)
  verdieping: string;         // Floor/level
  projectNummer: string;      // Project number (important - searchable)
  specSheetNumber: number;    // Specification sheet number (sequential from 1)
  omschrijving: string;       // Description/title of the specification (required)
  datumUitvoering: string;    // Execution date
  datum: string;              // Date
  datumGemeld: string;        // Reported date
  discipline: Discipline;     // Discipline
  datumVerstrekt: string;     // Provided date
  ak: number;                 // AK percentage (default 15%)
  akkoordStatus: AkkoordStatus; // Approval status: JA / NTB / NEE
}

// Work Item within Spec Sheet
export interface SpecWorkItem {
  id: string;
  item: string;               // Item identifier
  omschrijving: string;       // Description
  opmerking: string;          // Note
  aantal: number;             // #
  ehd: string;                // Unit
  prijsPerEhd: number;        // Price per unit (verkoopprijs)
  prijsTotaal: number;        // Total sell price (aantal * prijsPerEhd)
  inkoopprijs: number;        // Total purchase cost (aantal * sum of categorieen unit prices)
  ak: number;                 // AK percentage for this item
  categorieen: Record<string, number>; // Category unit prices (per ehd)
}

// Specification Sheet Totals
export interface SpecSheetTotals {
  materiaalMsWp: number;
  arbeidMsWp: number;
  afwerkenMs: number;
  materiaalSysteemplafonds: number;
  arbeidSysteemplafonds: number;
  transport: number;
  stucwerk: number;
  schilderwerk: number;
  tegelwerk: number;
  brandpreventie: number;
  timmerwerk: number;
  vloeren: number;
  overige: number;
  overige2: number;
  overige3: number;
  kosten: number;             // Sum of all category totals (inkoopkosten excl. AK)
  omzet: number;              // Total sell price
  ak: number;                 // Kept for backwards compat (not used — per-item AK)
  akBedrag: number;           // Total AK amount (sum of item AK amounts)
  kostenTotaal: number;       // Total costs = kosten + akBedrag
  winst: number;              // Profit = omzet - kostenTotaal
  winstPercentage: number;    // Profit percentage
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
  inkoopprijs: string;    // auto-calculated: aantal × sum(categorieen unit prices)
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

export const WORK_ITEM_TYPE_LABELS: Record<WorkItemType, string> = {
  meerwerk: 'Meerwerk',
  minderwerk: 'Minderwerk',
};

export const WORK_ITEM_TYPE_COLORS: Record<WorkItemType, string> = {
  meerwerk: 'bg-green-100 text-green-800',
  minderwerk: 'bg-red-100 text-red-800',
};

export const WORK_CATEGORY_LABELS: Record<WorkCategory, string> = {
  afwerking: 'Afwerking',
  installatie: 'Installatie',
  constructie: 'Constructie',
  materialen: 'Materialen',
  arbeid: 'Arbeid',
  overig: 'Overig',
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
  'Overige3',
] as const;

export type WorkItemCategory = typeof WORK_ITEM_CATEGORIES[number];

// Discipline Options
export const DISCIPLINE_OPTIONS: Discipline[] = [
  'Brandpreventie',
  'Schilderwerk',
  'Stucwerk',
  'Tegelwerk',
  'Timmerwerk',
];

// Akkoord Status Options
export const AKKOORD_OPTIONS: { value: AkkoordStatus; label: string }[] = [
  { value: 'NTB', label: 'NTB' },
  { value: 'JA',  label: 'JA - Akkoord' },
  { value: 'NEE', label: 'NEE - Niet akkoord' },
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
  on_hold: 'On hold',
};

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  planning: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  on_hold: 'bg-orange-100 text-orange-800',
};

export const DISCIPLINE_LABELS: Record<Discipline, string> = {
  Brandpreventie: 'Brandpreventie',
  Schilderwerk: 'Schilderwerk',
  Stucwerk: 'Stucwerk',
  Tegelwerk: 'Tegelwerk',
  Timmerwerk: 'Timmerwerk',
};
