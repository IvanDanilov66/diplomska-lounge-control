import type { ComponentProps } from 'react';

type InputProps = ComponentProps<'input'>;

export default function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      className={`w-full rounded-lg border border-border bg-black/20 p-3 text-white outline-none transition-colors focus:border-accent ${className}`}
      {...props}
    />
  );
}
