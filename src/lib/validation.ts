import type { 
  ProjectFormData, 
  WorkItemFormData, 
  ValidationError,
  ProjectStatus,
  WorkCategory,
  WorkItemType
} from '../types';

// Project Validation
export const validateProject = (data: ProjectFormData): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  // Project Name
  if (!data.name || data.name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Projectnaam moet minimaal 2 tekens bevatten' });
  } else if (data.name.length > 100) {
    errors.push({ field: 'name', message: 'Projectnaam mag maximaal 100 tekens bevatten' });
  }
  
  // Customer Name
  if (!data.customer.name || data.customer.name.trim().length < 2) {
    errors.push({ field: 'customer.name', message: 'Klantnaam moet minimaal 2 tekens bevatten' });
  } else if (data.customer.name.length > 100) {
    errors.push({ field: 'customer.name', message: 'Klantnaam mag maximaal 100 tekens bevatten' });
  }
  
  // Email
  if (data.customer.email && !isValidEmail(data.customer.email)) {
    errors.push({ field: 'customer.email', message: 'Ongeldig e-mailadres' });
  }
  
  // Phone (optional but validate if provided)
  if (data.customer.phone && !isValidPhone(data.customer.phone)) {
    errors.push({ field: 'customer.phone', message: 'Ongeldig telefoonnummer' });
  }
  
  // Address
  if (!data.address.street || data.address.street.trim().length < 2) {
    errors.push({ field: 'address.street', message: 'Straatnaam is verplicht' });
  }
  
  if (!data.address.postalCode || data.address.postalCode.trim().length < 4) {
    errors.push({ field: 'address.postalCode', message: 'Postcode is verplicht' });
  }
  
  if (!data.address.city || data.address.city.trim().length < 2) {
    errors.push({ field: 'address.city', message: 'Plaats is verplicht' });
  }
  
  // Start Date
  if (!data.startDate) {
    errors.push({ field: 'startDate', message: 'Startdatum is verplicht' });
  }
  
  // End Date (optional)
  if (data.endDate && data.startDate && data.endDate < data.startDate) {
    errors.push({ field: 'endDate', message: 'Einddatum moet na startdatum liggen' });
  }
  
  // Status
  const validStatuses: ProjectStatus[] = ['planning', 'in_progress', 'completed', 'on_hold'];
  if (!validStatuses.includes(data.status)) {
    errors.push({ field: 'status', message: 'Ongeldige status' });
  }
  
  return errors;
};

// Work Item Validation
export const validateWorkItem = (data: WorkItemFormData): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  // Type
  const validTypes: WorkItemType[] = ['meerwerk', 'minderwerk'];
  if (!validTypes.includes(data.type as WorkItemType)) {
    errors.push({ field: 'type', message: 'Type moet meerwerk of minderwerk zijn' });
  }

  // Description
  if (!data.description || data.description.trim().length < 3) {
    errors.push({ field: 'description', message: 'Beschrijving moet minimaal 3 tekens bevatten' });
  } else if (data.description.length > 500) {
    errors.push({ field: 'description', message: 'Beschrijving mag maximaal 500 tekens bevatten' });
  }

  // Amount
  const amount = parseFloat(data.amount);
  if (!data.amount || isNaN(amount)) {
    errors.push({ field: 'amount', message: 'Bedrag is verplicht' });
  } else if (amount <= 0) {
    errors.push({ field: 'amount', message: 'Bedrag moet positief zijn' });
  }

  // Category
  const validCategories: WorkCategory[] = ['afwerking', 'installatie', 'constructie', 'materialen', 'arbeid', 'overig'];
  if (!validCategories.includes(data.category as WorkCategory)) {
    errors.push({ field: 'category', message: 'Ongeldige categorie' });
  }
  
  // Specification Reference (optional)
  if (data.specificationRef && data.specificationRef.length > 200) {
    errors.push({ field: 'specificationRef', message: 'Referentie mag maximaal 200 tekens bevatten' });
  }
  
  return errors;
};

// Helper Functions
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPhone = (phone: string): boolean => {
  // Allow various phone formats: +31, 06, (0)31, etc.
  const phoneRegex = /^[\d\s\-+()]{7,20}$/;
  return phoneRegex.test(phone);
};

// Format error for display
export const formatValidationErrors = (errors: ValidationError[]): Record<string, string> => {
  const formatted: Record<string, string> = {};
  errors.forEach(error => {
    formatted[error.field] = error.message;
  });
  return formatted;
};

// Currency formatting
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount);
};

// Date formatting
export const formatDate = (dateString: string): string => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('nl-NL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
};

// Parse currency input to number
export const parseCurrency = (value: string): number => {
  // Remove currency symbols, spaces, and thousand separators
  const cleaned = value.replace(/[€\s.,]/g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};
