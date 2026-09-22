import type { ComponentProps } from 'react';

type PanelProps = ComponentProps<'div'>;

export default function Panel({ className = '', ...props }: PanelProps) {
  return (
    <div
      className={`rounded-2xl border border-border bg-card p-6 shadow-[0_4px_30px_rgba(0,0,0,0.5)] backdrop-blur-md ${className}`}
      {...props}
    />
  );
}
