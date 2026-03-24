import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Layout } from '../components/layout';
import { Button, Input, Select, Modal } from '../components/common';
import { validateProject, formatValidationErrors } from '../lib/validation';
import type { ProjectFormData } from '../types';
import { PROJECT_STATUS_LABELS } from '../types';
import { Trash2 } from 'lucide-react';

const empty: ProjectFormData = {
  name: '', projectNummer: '', status: 'planning',
  customer: { name: '', email: '', phone: '' },
  address: { street: '', postalCode: '', city: '' },
  startDate: '', endDate: '',
};

export const ProjectForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addProject, updateProject, getProject, deleteProject } = useApp();

  const isEditing = Boolean(id);
  const [form, setForm] = useState<ProjectFormData>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (isEditing && id) {
      const p = getProject(id);
      if (p) {
        setForm({
          name: p.name, projectNummer: p.projectNummer, status: p.status,
          customer: { ...p.customer }, address: { ...p.address },
          startDate: p.startDate, endDate: p.endDate || '',
        });
      }
    }
  }, [id, isEditing, getProject]);

  const set = (field: string, value: string) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setForm(prev => ({
        ...prev,
        [parent]: { ...(prev[parent as keyof ProjectFormData] as object), [child]: value },
      }));
    } else {
      setForm(prev => ({ ...prev, [field]: value }));
    }
    if (errors[field]) setErrors(prev => { const e = { ...prev }; delete e[field]; return e; });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateProject(form);
    if (errs.length > 0) { setErrors(formatValidationErrors(errs)); return; }
    setSaving(true);
    try {
      if (isEditing && id) { await updateProject(id, form); } else { await addProject(form); }
      navigate('/projects');
    } catch {
      setErrors({ submit: 'Er is iets misgegaan bij het opslaan.' });
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try { await deleteProject(id); navigate('/projects'); }
    catch { setErrors({ submit: 'Verwijderen mislukt.' }); }
    finally { setDeleting(false); setShowDelete(false); }
  };

  const statusOptions = Object.entries(PROJECT_STATUS_LABELS).map(([v, l]) => ({ value: v, label: l }));

  return (
    <Layout
      title={isEditing ? 'Project bewerken' : 'Nieuw project'}
      breadcrumbs={[
        { label: 'Projecten', to: '/projects' },
        { label: isEditing ? 'Bewerken' : 'Nieuw project' },
      ]}
    >
      <div style={{ maxWidth: 760 }}>
        {errors.submit && (
          <div style={{
            background: 'var(--red-bg)', border: '1px solid #FECACA',
            color: 'var(--red)', padding: '9px 12px', borderRadius: 'var(--r-md)',
            fontSize: 12.5, marginBottom: 14,
          }}>
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Projectgegevens */}
          <div className="panel">
            <div className="panel-head"><span className="panel-head-title">Projectgegevens</span></div>
            <div className="panel-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <Input
                    label="Projectnaam *"
                    value={form.name}
                    onChange={e => set('name', e.target.value)}
                    error={errors.name}
                    placeholder="Naam van het project"
                  />
                </div>
                <Input
                  label="Projectnummer *"
                  value={form.projectNummer}
                  onChange={e => set('projectNummer', e.target.value)}
                  placeholder="PRJ-2024-001"
                />
                <Select
                  label="Status"
                  value={form.status}
                  onChange={e => set('status', e.target.value)}
                  options={statusOptions}
                />
                <Input
                  label="Startdatum *"
                  type="date"
                  value={form.startDate}
                  onChange={e => set('startDate', e.target.value)}
                  error={errors.startDate}
                />
                <Input
                  label="Einddatum"
                  type="date"
                  value={form.endDate}
                  onChange={e => set('endDate', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Opdrachtgever */}
          <div className="panel">
            <div className="panel-head"><span className="panel-head-title">Opdrachtgever</span></div>
            <div className="panel-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <Input
                  label="Naam *"
                  value={form.customer.name}
                  onChange={e => set('customer.name', e.target.value)}
                  error={errors['customer.name']}
                  placeholder="Naam opdrachtgever"
                />
                <Input
                  label="E-mailadres"
                  type="email"
                  value={form.customer.email}
                  onChange={e => set('customer.email', e.target.value)}
                  placeholder="email@example.com"
                />
                <Input
                  label="Telefoonnummer"
                  type="tel"
                  value={form.customer.phone}
                  onChange={e => set('customer.phone', e.target.value)}
                  placeholder="06-12345678"
                />
              </div>
            </div>
          </div>

          {/* Adres */}
          <div className="panel">
            <div className="panel-head"><span className="panel-head-title">Projectadres</span></div>
            <div className="panel-body">
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12 }}>
                <Input
                  label="Straat en huisnummer *"
                  value={form.address.street}
                  onChange={e => set('address.street', e.target.value)}
                  error={errors['address.street']}
                  placeholder="Straat 123"
                />
                <Input
                  label="Postcode *"
                  value={form.address.postalCode}
                  onChange={e => set('address.postalCode', e.target.value)}
                  error={errors['address.postalCode']}
                  placeholder="1234 AB"
                />
                <Input
                  label="Plaats *"
                  value={form.address.city}
                  onChange={e => set('address.city', e.target.value)}
                  error={errors['address.city']}
                  placeholder="Amsterdam"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
            <div>
              {isEditing && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowDelete(true)}>
                  <Trash2 size={13} /> Project verwijderen
                </Button>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
                Annuleren
              </Button>
              <Button type="submit" isLoading={saving}>
                {isEditing ? 'Wijzigingen opslaan' : 'Project aanmaken'}
              </Button>
            </div>
          </div>
        </form>
      </div>

      <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Project verwijderen" size="sm">
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
          Weet u zeker dat u project <strong>{form.name}</strong> wilt verwijderen?
          Alle specificatiebladen worden ook verwijderd. Dit kan niet ongedaan worden gemaakt.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <Button variant="secondary" onClick={() => setShowDelete(false)}>Annuleren</Button>
          <Button variant="danger" onClick={handleDelete} isLoading={deleting}>Definitief verwijderen</Button>
        </div>
      </Modal>
    </Layout>
  );
};
