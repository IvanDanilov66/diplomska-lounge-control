import type { ComponentProps } from 'react';

export function Table({ className = '', ...props }: ComponentProps<'table'>) {
  return (
    <div className="w-full overflow-x-auto">
      <table
        className={`mt-4 w-full border-collapse text-left ${className}`}
        {...props}
      />
    </div>
  );
}

export function Th({ className = '', ...props }: ComponentProps<'th'>) {
  return (
    <th
      className={`border-b border-border p-3 font-semibold text-muted ${className}`}
      {...props}
    />
  );
}

export function Td({ className = '', ...props }: ComponentProps<'td'>) {
  return (
    <td className={`border-b border-border p-3 ${className}`} {...props} />
  );
}
