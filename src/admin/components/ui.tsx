import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'secondary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) => (
  <button
    type={type}
    className={`adm-btn adm-btn-${variant} adm-btn-${size} ${className}`.trim()}
    {...props}
  />
);

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export const IconButton: React.FC<IconButtonProps> = ({ label, className = '', ...props }) => (
  <button
    type="button"
    className={`adm-icon-btn ${className}`.trim()}
    aria-label={label}
    title={label}
    {...props}
  />
);

export const Field: React.FC<{
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ label, htmlFor, hint, error, children, className = '' }) => (
  <div className={`adm-field ${className}`.trim()}>
    <label className="adm-field-label" htmlFor={htmlFor}>
      {label}
    </label>
    {children}
    {hint && !error && <span className="adm-field-hint">{hint}</span>}
    {error && <span className="adm-field-error">{error}</span>}
  </div>
);

export const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className = '',
  ...props
}) => <input className={`adm-input ${className}`.trim()} {...props} />;

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className = '',
  ...props
}) => <textarea className={`adm-input adm-textarea ${className}`.trim()} {...props} />;

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({
  className = '',
  ...props
}) => <select className={`adm-input adm-select ${className}`.trim()} {...props} />;

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'neutral' | 'blue' | 'green' | 'red' | 'amber';
}> = ({ children, tone = 'neutral' }) => (
  <span className={`adm-badge adm-badge-${tone}`}>{children}</span>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="adm-empty">
    <strong>{title}</strong>
    <p>{description}</p>
    {action}
  </div>
);

export const SkeletonRows: React.FC<{ rows?: number }> = ({ rows = 6 }) => (
  <div className="adm-skeleton" aria-hidden="true">
    {Array.from({ length: rows }).map((_, index) => (
      <div key={index} className="adm-skeleton-row" />
    ))}
  </div>
);

export const SectionHeader: React.FC<{
  title: string;
  description?: string;
  actions?: React.ReactNode;
}> = ({ title, description, actions }) => (
  <div className="adm-section-header">
    <div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
    {actions && <div className="adm-section-actions">{actions}</div>}
  </div>
);

export const Toggle: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <label className="adm-toggle">
    <input
      type="checkbox"
      checked={checked}
      onChange={event => onChange(event.target.checked)}
    />
    <span className="adm-toggle-track" aria-hidden="true">
      <span className="adm-toggle-thumb" />
    </span>
    <span className="adm-toggle-label">{label}</span>
  </label>
);

export function formatDate(value: string | null | undefined) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatBytes(bytes: number) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}
