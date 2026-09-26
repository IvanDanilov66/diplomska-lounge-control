export type ButtonVariant = 'primary' | 'danger' | 'ghost' | 'success';
export type ButtonSize = 'md' | 'sm' | 'icon';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:enabled:bg-accent-hover hover:enabled:-translate-y-0.5',
  danger: 'bg-danger text-white hover:enabled:bg-danger-hover',
  ghost: 'border border-border text-fg hover:enabled:bg-white/10',
  success: 'border border-success text-success hover:enabled:bg-success/10',
};

const sizeClasses: Record<ButtonSize, string> = {
  md: 'px-6 py-3 text-sm',
  sm: 'px-3 py-1.5 text-xs',
  icon: 'p-2',
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
) {
  return `inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]}`;
}
