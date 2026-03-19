import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Input, Select, TextArea } from '../components/common';
import { validateWorkItem, formatValidationErrors } from '../lib/validation';
import type { WorkItemFormData, WorkItemType } from '../types';
import { WORK_CATEGORY_LABELS, WORK_ITEM_TYPE_LABELS } from '../types';

const defaultFormData: WorkItemFormData = {
  type: 'meerwerk',
  description: '',
  amount: '',
  category: 'arbeid',
  specificationRef: ''
};

export const WorkItemForm = () => {
  const navigate = useNavigate();
  const { projectId, itemId } = useParams();
  const { addWorkItem, updateWorkItem, getWorkItemsForProject, getProject } = useApp();
  
  const isEditing = Boolean(itemId);
  const project = projectId ? getProject(projectId) : undefined;
  const workItems = projectId ? getWorkItemsForProject(projectId) : [];
  const existingItem = itemId ? workItems.find(w => w.id === itemId) : undefined;
  
  const [formData, setFormData] = useState<WorkItemFormData>(defaultFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load existing item data if editing
  useEffect(() => {
    if (isEditing && existingItem) {
      setFormData({
        type: existingItem.type,
        description: existingItem.description,
        amount: existingItem.amount.toString(),
        category: existingItem.category,
        specificationRef: existingItem.specificationRef || ''
      });
    }
  }, [isEditing, existingItem]);

  if (!project || !projectId) {
    return (
      <Layout title="Item Toevoegen">
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">Project niet gevonden.</p>
          <Button onClick={() => navigate('/projects')}>Terug naar Projecten</Button>
        </div>
      </Layout>
    );
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    const validationErrors = validateWorkItem(formData);
    if (validationErrors.length > 0) {
      setErrors(formatValidationErrors(validationErrors));
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing && itemId) {
        await updateWorkItem(itemId, formData);
      } else {
        await addWorkItem(projectId, formData);
      }
      navigate(`/projects/${projectId}`);
    } catch (error) {
      console.error('Error saving work item:', error);
      setErrors({ submit: 'Er is iets misgegaan bij het opslaan.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = Object.entries(WORK_CATEGORY_LABELS).map(([value, label]) => ({
    value,
    label
  }));

  return (
    <Layout title={isEditing ? 'Item Bewerken' : 'Nieuw Meerwerk/Minderwerk'}>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">{isEditing ? 'Item Bewerken' : 'Nieuw meerwerk/minderwerk'}</h1>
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
              {isEditing ? 'Bewerken' : 'Nieuw item'}
            </span>
          </nav>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Error Message */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          {/* Work Item Form */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Item Gegevens</h2>
            
            <div className="space-y-4">
              {/* Type Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Type</label>
                <div className="flex gap-4">
                  {(['meerwerk', 'minderwerk'] as const).map(type => (
                    <label
                      key={type}
                      className={`
                        flex-1 flex items-center justify-center gap-2 p-4 rounded-lg border-2 cursor-pointer
                        transition-colors
                        ${formData.type === type 
                          ? type === 'meerwerk' 
                            ? 'border-green-500 bg-green-50 text-green-700' 
                            : 'border-red-500 bg-red-50 text-red-700'
                          : 'border-slate-200 hover:border-slate-300'
                        }
                      `}
                    >
                      <input
                        type="radio"
                        name="type"
                        value={type}
                        checked={formData.type === type}
                        onChange={e => handleChange('type', e.target.value)}
                        className="sr-only"
                      />
                      <span className="text-lg font-medium">{WORK_ITEM_TYPE_LABELS[type]}</span>
                    </label>
                  ))}
                </div>
                {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Bedrag (€)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={e => handleChange('amount', e.target.value)}
                  error={errors.amount}
                  placeholder="0.00"
                  required
                />
                
                <Select
                  label="Categorie"
                  value={formData.category}
                  onChange={e => handleChange('category', e.target.value)}
                  options={categoryOptions}
                  error={errors.category}
                />
              </div>

              <TextArea
                label="Beschrijving"
                value={formData.description}
                onChange={e => handleChange('description', e.target.value)}
                error={errors.description}
                placeholder="Beschrijf het meerwerk of minderwerk..."
                rows={3}
                required
              />

              <Input
                label="Specificatie Referentie"
                value={formData.specificationRef}
                onChange={e => handleChange('specificationRef', e.target.value)}
                error={errors.specificationRef}
                placeholder="Bijv. Tekening #, Offerte ref, etc."
              />
            </div>
          </div>

          {/* Preview */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Preview</h2>
            <div className={`p-4 rounded-lg ${formData.type === 'meerwerk' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <span className={`text-sm font-medium ${formData.type === 'meerwerk' ? 'text-green-700' : 'text-red-700'}`}>
                    {WORK_ITEM_TYPE_LABELS[formData.type as WorkItemType]}
                  </span>
                  <span className="mx-2 text-slate-400">•</span>
                  <span className="text-sm text-slate-600">
                    {WORK_CATEGORY_LABELS[formData.category as keyof typeof WORK_CATEGORY_LABELS]}
                  </span>
                </div>
                <span className={`text-xl font-bold ${formData.type === 'meerwerk' ? 'text-green-600' : 'text-red-600'}`}>
                  {formData.type === 'meerwerk' ? '+' : '-'}€{formData.amount || '0.00'}
                </span>
              </div>
              {formData.description && (
                <p className="mt-2 text-sm text-slate-700">{formData.description}</p>
              )}
            </div>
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
              {isEditing ? 'Wijzigingen Opslaan' : 'Item Toevoegen'}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
};
