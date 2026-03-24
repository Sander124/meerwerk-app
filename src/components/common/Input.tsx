import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  mono?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, mono, className = '', id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const isNumber = props.type === 'number';

    return (
      <div className="field" style={{ width: '100%' }}>
        {label && (
          <label htmlFor={inputId} className="flabel">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`finput ${error ? 'error' : ''} ${mono || isNumber ? 'mono' : ''} ${className}`}
          {...props}
        />
        {error && <span className="ferror">{error}</span>}
        {helperText && !error && (
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{helperText}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
