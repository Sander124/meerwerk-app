import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

const variantClass: Record<string, string> = {
  default: 'badge-gray',
  success: 'badge-green',
  warning: 'badge-amber',
  danger:  'badge-red',
  info:    'badge-blue',
};

export const Badge = ({ children, variant = 'default' }: BadgeProps) => (
  <span className={`badge ${variantClass[variant]}`}>{children}</span>
);
