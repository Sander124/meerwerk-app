import { forwardRef, type SelectHTMLAttributes } from 'react';

interface SelectOption { value: string; label: string; }

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, options, error, id, ...props }, ref) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    return (
      <div className="field" style={{ width: '100%' }}>
        {label && <label htmlFor={selectId} className="flabel">{label}</label>}
        <select
          ref={ref}
          id={selectId}
          className={`fselect ${error ? 'error' : ''}`}
          {...props}
        >
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        {error && <span className="ferror">{error}</span>}
      </div>
    );
  }
);

Select.displayName = 'Select';
