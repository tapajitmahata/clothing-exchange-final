import React from 'react';

export function Spinner({ className = '' }) {
  return <div className={`h-6 w-6 animate-spin rounded-full border-2 border-fern border-t-transparent ${className}`} />;
}

export function PageSpinner() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner />
    </div>
  );
}

export function EmptyState({ title, subtitle, action }) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-16 text-center">
      <h3 className="font-display text-xl text-ink">{title}</h3>
      {subtitle && <p className="max-w-sm text-sm text-ink/60">{subtitle}</p>}
      {action}
    </div>
  );
}

export function StatusBadge({ status }) {
  const styles = {
    Pending: 'bg-gold/20 text-clay-dark',
    Accepted: 'bg-fern/20 text-fern-dark',
    Rejected: 'bg-red-100 text-red-700',
    Cancelled: 'bg-ink/10 text-ink/60',
    Completed: 'bg-moss/20 text-moss-dark',
    Available: 'bg-fern/20 text-fern-dark',
    'Pending Swap': 'bg-gold/20 text-clay-dark',
    Swapped: 'bg-moss/20 text-moss-dark',
    Unavailable: 'bg-ink/10 text-ink/60',
  };
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${styles[status] || 'bg-ink/10 text-ink/60'}`}>
      {status}
    </span>
  );
}
