import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Input, Select, Modal } from '../components/common';
import { validateProject, formatValidationErrors } from '../lib/validation';
import type { ProjectFormData } from '../types';
import { PROJECT_STATUS_LABELS } from '../types';
import type { ProjectCategory } from '../types';

const defaultFormData: ProjectFormData = {
  name: '',
  customer: {
    name: '',
    email: '',
    phone: ''
  },
  address: {
    street: '',
    postalCode: '',
    city: ''
  },
  startDate: '',
  endDate: '',
  status: 'planning',
  projectNummer: '',
  category: 'Woningbouw',
  bedrijfsleider: '',
  uitvoerder: '',
  werkvoorbereider: ''
};

export const ProjectForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addProject, updateProject, getProject, deleteProject } = useApp();
  
  const isEditing = Boolean(id);
  const [formData, setFormData] = useState<ProjectFormData>(defaultFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load project data if editing
  useEffect(() => {
    if (isEditing && id) {
      const project = getProject(id);
      if (project) {
        setFormData({
          name: project.name,
          customer: { ...project.customer },
          address: { ...project.address },
          startDate: project.startDate,
          endDate: project.endDate || '',
          status: project.status,
          projectNummer: project.projectNummer,
          category: project.category,
          bedrijfsleider: project.bedrijfsleider,
          uitvoerder: project.uitvoerder,
          werkvoorbereider: project.werkvoorbereider
        });
      }
    }
  }, [id, isEditing, getProject]);

  const handleChange = (field: string, value: string) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof ProjectFormData] as object),
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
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
    const validationErrors = validateProject(formData);
    if (validationErrors.length > 0) {
      setErrors(formatValidationErrors(validationErrors));
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing && id) {
        await updateProject(id, formData);
      } else {
        await addProject(formData);
      }
      navigate('/projects');
    } catch (error) {
      console.error('Error saving project:', error);
      setErrors({ submit: 'Er is iets misgegaan bij het opslaan.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    
    setIsDeleting(true);
    try {
      await deleteProject(id);
      navigate('/projects');
    } catch (error) {
      console.error('Error deleting project:', error);
      setErrors({ submit: 'Er is iets misgegaan bij het verwijderen.' });
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const statusOptions = Object.entries(PROJECT_STATUS_LABELS).map(([value, label]) => ({
    value,
    label
  }));
  
  const categoryOptions: ProjectCategory[] = [
    'Mutatie',
    'Renovatie',
    'Specials',
    'Woningbouw',
    'Utiliteit',
    'Anders'
  ];

  return (
    <Layout title={isEditing ? 'Project Bewerken' : 'Nieuw Project'}>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">{isEditing ? 'Project Bewerken' : 'Nieuw project'}</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Error Message */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          {/* Project Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Projectgegevens</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Projectnaam"
                value={formData.name}
                onChange={e => handleChange('name', e.target.value)}
                error={errors.name}
                placeholder="Bijv. Renovatie woning"
                required
              />
              <Input
                label="Projectnummer"
                value={formData.projectNummer}
                onChange={e => handleChange('projectNummer', e.target.value)}
                placeholder="Bijv. PRJ-2024-001"
                required
              />
              <Select
                label="Status"
                value={formData.status}
                onChange={e => handleChange('status', e.target.value)}
                options={statusOptions}
              />
              <Select
                label="Werk Categorie"
                value={formData.category}
                onChange={e => handleChange('category', e.target.value)}
                options={categoryOptions.map(cat => ({ value: cat, label: cat }))}
              />
              <Input
                label="Startdatum"
                type="date"
                value={formData.startDate}
                onChange={e => handleChange('startDate', e.target.value)}
                error={errors.startDate}
                required
              />
              <Input
                label="Einddatum"
                type="date"
                value={formData.endDate}
                onChange={e => handleChange('endDate', e.target.value)}
                error={errors.endDate}
              />
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Klantgegevens</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Naam"
                value={formData.customer.name}
                onChange={e => handleChange('customer.name', e.target.value)}
                error={errors['customer.name']}
                placeholder="Naam klant"
                required
              />
              <Input
                label="E-mail"
                type="email"
                value={formData.customer.email}
                onChange={e => handleChange('customer.email', e.target.value)}
                error={errors['customer.email']}
                placeholder="email@example.com"
              />
              <Input
                label="Telefoon"
                type="tel"
                value={formData.customer.phone}
                onChange={e => handleChange('customer.phone', e.target.value)}
                error={errors['customer.phone']}
                placeholder="06-12345678"
              />
            </div>
          </div>

          {/* Address Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Projectadres</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <Input
                  label="Straat en huisnummer"
                  value={formData.address.street}
                  onChange={e => handleChange('address.street', e.target.value)}
                  error={errors['address.street']}
                  placeholder="Straat 123"
                  required
                />
              </div>
              <Input
                label="Postcode"
                value={formData.address.postalCode}
                onChange={e => handleChange('address.postalCode', e.target.value)}
                error={errors['address.postalCode']}
                placeholder="1234 AB"
                required
              />
              <div className="md:col-span-3">
                <Input
                  label="Plaats"
                  value={formData.address.city}
                  onChange={e => handleChange('address.city', e.target.value)}
                  error={errors['address.city']}
                  placeholder="Amsterdam"
                  required
                />
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Teamleden</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Bedrijfsleider"
                value={formData.bedrijfsleider}
                onChange={e => handleChange('bedrijfsleider', e.target.value)}
                placeholder="Naam bedrijfsleider"
              />
              <Input
                label="Uitvoerder"
                value={formData.uitvoerder}
                onChange={e => handleChange('uitvoerder', e.target.value)}
                placeholder="Naam uitvoerder"
              />
              <Input
                label="Werkvoorbereider"
                value={formData.werkvoorbereider}
                onChange={e => handleChange('werkvoorbereider', e.target.value)}
                placeholder="Naam werkvoorbereider"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <div>
              {isEditing && (
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => setShowDeleteModal(true)}
                >
                  Project Verwijderen
                </Button>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(-1)}
              >
                Annuleren
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditing ? 'Wijzigingen Opslaan' : 'Project Aanmaken'}
              </Button>
            </div>
          </div>
        </form>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          title="Project Verwijderen"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-slate-600">
              Weet u zeker dat u dit project wilt verwijderen? Alle bijbehorende meerwerk- en minderwerk items worden ook verwijderd.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                Annuleren
              </Button>
              <Button variant="danger" onClick={handleDelete} isLoading={isDeleting}>
                Verwijderen
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  );
};
