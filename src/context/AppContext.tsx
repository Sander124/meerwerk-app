import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Project, SpecSheet, ProjectFormData, SpecSheetFormData, DashboardStats, WorkItem, WorkItemFormData } from '../types';
import { loadData, saveData } from '../lib/storage';
import { calculateDashboardStats, calculateSpecSheetTotals, calculateProjectTotal } from '../lib/calculations';

interface AppContextType {
  // Data
  projects: Project[];
  specSheets: SpecSheet[];
  workItems: WorkItem[];

  // Computed
  dashboardStats: DashboardStats;
  getProjectTotal: (projectId: string) => { meerwerk: number; minderwerk: number; netBalance: number };
  getSpecSheetsForProject: (projectId: string) => SpecSheet[];
  getWorkItemsForProject: (projectId: string) => WorkItem[];

  // Project CRUD
  addProject: (data: ProjectFormData) => Promise<Project>;
  updateProject: (id: string, data: ProjectFormData) => Promise<Project | null>;
  deleteProject: (id: string) => Promise<boolean>;
  getProject: (id: string) => Project | undefined;

  // Spec Sheet CRUD
  addSpecSheet: (projectId: string, data: SpecSheetFormData) => Promise<SpecSheet>;
  updateSpecSheet: (id: string, data: SpecSheetFormData) => Promise<SpecSheet | null>;
  deleteSpecSheet: (id: string) => Promise<boolean>;
  getSpecSheet: (id: string) => SpecSheet | undefined;

  // Work Item CRUD
  addWorkItem: (projectId: string, data: WorkItemFormData) => Promise<WorkItem>;
  updateWorkItem: (id: string, data: WorkItemFormData) => Promise<WorkItem | null>;
  deleteWorkItem: (id: string) => Promise<boolean>;
  getWorkItem: (id: string) => WorkItem | undefined;

  // UI State
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider = ({ children }: AppProviderProps) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [specSheets, setSpecSheets] = useState<SpecSheet[]>([]);
  const [workItems, setWorkItems] = useState<WorkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    const initializeData = () => {
      try {
        const data = loadData();

        // Backward compatibility: assign specSheetNumber to existing sheets
        const updatedSpecSheets = data.specSheets.map((sheet) => {
          if (!sheet.header.specSheetNumber) {
            // Assign sequential numbers within project
            const projectSheets = data.specSheets.filter(s => s.projectId === sheet.projectId);
            const sheetIndex = projectSheets.findIndex(s => s.id === sheet.id);
            return {
              ...sheet,
              header: {
                ...sheet.header,
                specSheetNumber: sheetIndex + 1
              }
            };
          }
          return sheet;
        });

        setProjects(data.projects);
        setSpecSheets(updatedSpecSheets);
        // Backward compatibility: workItems may not exist in old data
        setWorkItems(data.workItems ?? []);
      } catch (err) {
        setError('Fout bij het laden van gegevens');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    initializeData();
  }, []);

  // Save data whenever projects, specSheets, or workItems change
  useEffect(() => {
    if (!isLoading) {
      const success = saveData({ projects, specSheets, workItems });
      if (!success) {
        setError('Fout bij het opslaan van gegevens');
      }
    }
  }, [projects, specSheets, workItems, isLoading]);

  // Computed values
  const dashboardStats: DashboardStats = calculateDashboardStats(projects, specSheets);

  const getProjectTotal = (projectId: string) => {
    return calculateProjectTotal(specSheets, projectId);
  };

  const getSpecSheetsForProject = (projectId: string) => {
    return specSheets.filter(sheet => sheet.projectId === projectId);
  };

  const getWorkItemsForProject = (projectId: string) => {
    return workItems.filter(item => item.projectId === projectId);
  };

  // Project CRUD operations
  const addProject = async (data: ProjectFormData): Promise<Project> => {
    const now = new Date().toISOString();
    const newProject: Project = {
      id: uuidv4(),
      ...data,
      createdAt: now,
      updatedAt: now
    };

    setProjects(prev => [...prev, newProject]);
    return newProject;
  };

  const updateProject = async (id: string, data: ProjectFormData): Promise<Project | null> => {
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) return null;

    const updatedProject: Project = {
      ...projects[index],
      ...data,
      updatedAt: new Date().toISOString()
    };

    setProjects(prev => {
      const newProjects = [...prev];
      newProjects[index] = updatedProject;
      return newProjects;
    });

    return updatedProject;
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    const index = projects.findIndex(p => p.id === id);
    if (index === -1) return false;

    setProjects(prev => prev.filter(p => p.id !== id));
    // Also delete associated spec sheets and work items
    setSpecSheets(prev => prev.filter(s => s.projectId !== id));
    setWorkItems(prev => prev.filter(w => w.projectId !== id));

    return true;
  };

  const getProject = (id: string): Project | undefined => {
    return projects.find(p => p.id === id);
  };

  // Spec Sheet CRUD operations
  const addSpecSheet = async (projectId: string, data: SpecSheetFormData): Promise<SpecSheet> => {
    const now = new Date().toISOString();
    const totals = calculateSpecSheetTotals(data.workItems);

    const newSpecSheet: SpecSheet = {
      id: uuidv4(),
      projectId,
      header: data.header,
      workItems: data.workItems.map(item => ({ ...item, id: uuidv4() })),
      totals,
      createdAt: now,
      updatedAt: now
    };

    setSpecSheets(prev => [...prev, newSpecSheet]);
    return newSpecSheet;
  };

  const updateSpecSheet = async (id: string, data: SpecSheetFormData): Promise<SpecSheet | null> => {
    const index = specSheets.findIndex(s => s.id === id);
    if (index === -1) return null;

    const totals = calculateSpecSheetTotals(data.workItems);

    const updatedSpecSheet: SpecSheet = {
      ...specSheets[index],
      header: data.header,
      workItems: data.workItems.map(item => ({ ...item, id: uuidv4() })),
      totals,
      updatedAt: new Date().toISOString()
    };

    setSpecSheets(prev => {
      const newSpecSheets = [...prev];
      newSpecSheets[index] = updatedSpecSheet;
      return newSpecSheets;
    });

    return updatedSpecSheet;
  };

  const deleteSpecSheet = async (id: string): Promise<boolean> => {
    const index = specSheets.findIndex(s => s.id === id);
    if (index === -1) return false;

    setSpecSheets(prev => prev.filter(s => s.id !== id));
    return true;
  };

  const getSpecSheet = (id: string): SpecSheet | undefined => {
    return specSheets.find(s => s.id === id);
  };

  // Work Item CRUD operations
  const addWorkItem = async (projectId: string, data: WorkItemFormData): Promise<WorkItem> => {
    const now = new Date().toISOString();
    const newWorkItem: WorkItem = {
      id: uuidv4(),
      projectId,
      type: data.type as WorkItem['type'],
      description: data.description,
      amount: parseFloat(data.amount),
      category: data.category as WorkItem['category'],
      specificationRef: data.specificationRef || undefined,
      createdAt: now,
      updatedAt: now
    };

    setWorkItems(prev => [...prev, newWorkItem]);
    return newWorkItem;
  };

  const updateWorkItem = async (id: string, data: WorkItemFormData): Promise<WorkItem | null> => {
    const index = workItems.findIndex(w => w.id === id);
    if (index === -1) return null;

    const updatedWorkItem: WorkItem = {
      ...workItems[index],
      type: data.type as WorkItem['type'],
      description: data.description,
      amount: parseFloat(data.amount),
      category: data.category as WorkItem['category'],
      specificationRef: data.specificationRef || undefined,
      updatedAt: new Date().toISOString()
    };

    setWorkItems(prev => {
      const newWorkItems = [...prev];
      newWorkItems[index] = updatedWorkItem;
      return newWorkItems;
    });

    return updatedWorkItem;
  };

  const deleteWorkItem = async (id: string): Promise<boolean> => {
    const index = workItems.findIndex(w => w.id === id);
    if (index === -1) return false;

    setWorkItems(prev => prev.filter(w => w.id !== id));
    return true;
  };

  const getWorkItem = (id: string): WorkItem | undefined => {
    return workItems.find(w => w.id === id);
  };

  const clearError = () => setError(null);

  const value: AppContextType = {
    projects,
    specSheets,
    workItems,
    dashboardStats,
    getProjectTotal,
    getSpecSheetsForProject,
    getWorkItemsForProject,
    addProject,
    updateProject,
    deleteProject,
    getProject,
    addSpecSheet,
    updateSpecSheet,
    deleteSpecSheet,
    getSpecSheet,
    addWorkItem,
    updateWorkItem,
    deleteWorkItem,
    getWorkItem,
    isLoading,
    error,
    clearError
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
