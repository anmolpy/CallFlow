import type { ReactNode } from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({ title, subtitle, action, children, className = '' }: CardProps) {
  return (
    <section className={`panel min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {(title || subtitle || action) && (
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            {title && <h2 className="text-xl font-bold leading-tight tracking-[-.04em]">{title}</h2>}
            {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className="panel-body p-5 sm:p-6">{children}</div>
    </section>
  );
}
