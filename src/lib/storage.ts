import type { Project, SpecSheet, WorkItem, StorageData, ExportData } from '../types';

const STORAGE_KEY = 'meerwerk_app_data';
const VERSION = '1.0.0';

// Default empty data
const getDefaultData = (): StorageData => ({
  projects: [],
  specSheets: [],
  workItems: []
});

// Load data from LocalStorage
export const loadData = (): StorageData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return getDefaultData();
    }

    const parsed = JSON.parse(stored);

    // Validate structure
    if (!parsed.projects || !parsed.specSheets || !parsed.workItems) {
      console.warn('Invalid data structure in storage, resetting...');
      return getDefaultData();
    }

    return parsed as StorageData;
  } catch (error) {
    console.error('Error loading data from LocalStorage:', error);
    return getDefaultData();
  }
};

// Save data to LocalStorage
export const saveData = (data: StorageData): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving data to LocalStorage:', error);
    return false;
  }
};

// Clear all data
export const clearData = (): boolean => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing data from LocalStorage:', error);
    return false;
  }
};

// Export data to JSON
export const exportToJSON = (data: StorageData): string => {
  const exportData: ExportData = {
    version: VERSION,
    exportedAt: new Date().toISOString(),
    projects: data.projects,
    specSheets: data.specSheets,
    workItems: data.workItems
  };

  return JSON.stringify(exportData, null, 2);
};

// Export single project to JSON
export const exportProjectToJSON = (project: Project, specSheets: SpecSheet[], workItems: WorkItem[]): string => {
  const exportData: ExportData = {
    version: VERSION,
    exportedAt: new Date().toISOString(),
    projects: [project],
    specSheets: specSheets,
    workItems: workItems
  };

  return JSON.stringify(exportData, null, 2);
};

// Download JSON file
export const downloadJSON = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Generate filename with timestamp
export const generateFilename = (prefix: string): string => {
  const timestamp = new Date().toISOString().slice(0, 10);
  return `${prefix}_${timestamp}.json`;
};

// Import data from JSON
export const importFromJSON = (jsonString: string): StorageData | null => {
  try {
    const parsed = JSON.parse(jsonString);

    // Validate structure
    if (!parsed.projects || !parsed.specSheets || !parsed.workItems) {
      throw new Error('Invalid data structure');
    }

    // Validate array types
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.specSheets) || !Array.isArray(parsed.workItems)) {
      throw new Error('Invalid data format');
    }

    return {
      projects: parsed.projects,
      specSheets: parsed.specSheets,
      workItems: parsed.workItems
    };
  } catch (error) {
    console.error('Error importing data:', error);
    return null;
  }
};
