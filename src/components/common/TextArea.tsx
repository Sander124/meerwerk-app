import { forwardRef, type TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, helperText, id, ...props }, ref) => {
    const textareaId = id || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <div className="field" style={{ width: '100%' }}>
        {label && <label htmlFor={textareaId} className="flabel">{label}</label>}
        <textarea
          ref={ref}
          id={textareaId}
          style={{
            padding: '7px 9px',
            border: `1px solid ${error ? 'var(--red)' : 'var(--border)'}`,
            borderRadius: 'var(--r-md)',
            background: 'white',
            width: '100%',
            fontFamily: 'var(--font)',
            fontSize: 12.5,
            color: 'var(--text)',
            outline: 'none',
            resize: 'vertical',
            minHeight: 80,
            transition: 'border-color 0.1s, box-shadow 0.1s',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'var(--kw-blue)';
            e.target.style.boxShadow = '0 0 0 2px rgba(75,163,199,0.18)';
          }}
          onBlur={e => {
            e.target.style.borderColor = error ? 'var(--red)' : 'var(--border)';
            e.target.style.boxShadow = 'none';
          }}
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

TextArea.displayName = 'TextArea';
