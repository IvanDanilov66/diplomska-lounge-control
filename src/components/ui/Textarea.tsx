import type { ComponentProps } from 'react';

type TextareaProps = ComponentProps<'textarea'>;

export default function Textarea({ className = '', ...props }: TextareaProps) {
  return (
    <textarea
      className={`w-full resize-y rounded-lg border border-border bg-black/20 p-3 text-white outline-none transition-colors focus:border-accent ${className}`}
      {...props}
    />
  );
}
