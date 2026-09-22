import type { ComponentProps } from 'react';

type ButtonProps = ComponentProps<'button'> & {
  variant?: 'primary' | 'danger' | 'ghost';
  size?: 'md' | 'sm';
};

const variantClasses = {
  primary:
    'bg-accent text-white hover:enabled:bg-accent-hover hover:enabled:-translate-y-0.5',
  danger: 'bg-danger text-white hover:enabled:bg-danger-hover',
  ghost: 'border border-border text-fg hover:enabled:bg-white/10',
};

const sizeClasses = {
  md: 'px-6 py-3 text-sm',
  sm: 'px-3 py-1.5 text-xs',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    />
  );
}
