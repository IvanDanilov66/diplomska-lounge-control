import type { ComponentProps } from 'react';

type SelectProps = ComponentProps<'select'>;

export default function Select({ className = '', ...props }: SelectProps) {
  return (
    <select
      className={`w-full rounded-lg border border-border bg-black/20 p-3 text-white outline-none transition-colors focus:border-accent [&_option]:bg-page ${className}`}
      {...props}
    />
  );
}
