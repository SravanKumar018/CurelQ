'use client';

import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<string, string> = {
  // Triage & Clinical
  Emergency: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20',
  Critical: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/20',
  Urgent: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/20',
  'Lab Ready': 'bg-sky-50 text-sky-700 border-sky-200 ring-sky-500/20',
  Routine: 'bg-slate-100 text-slate-700 border-slate-200',
  Normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Conditions
  Active: 'bg-teal-50 text-teal-700 border-teal-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Monitoring: 'bg-indigo-50 text-indigo-700 border-indigo-200',

  // Appointments & Tasks
  Scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
  'Checked In': 'bg-amber-50 text-amber-700 border-amber-200',
  'In Progress': 'bg-teal-50 text-teal-700 border-teal-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  'No Show': 'bg-rose-50 text-rose-600 border-rose-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Paused: 'bg-slate-100 text-slate-600 border-slate-200',

  // Beds
  Occupied: 'bg-sky-50 text-sky-700 border-sky-200',
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cleaning: 'bg-amber-50 text-amber-700 border-amber-200',
  Reserved: 'bg-purple-50 text-purple-700 border-purple-200',

  // Calls & Payments
  Failed: 'bg-rose-50 text-rose-700 border-rose-200',
  'No Answer': 'bg-amber-50 text-amber-700 border-amber-200',
  Queued: 'bg-slate-100 text-slate-600 border-slate-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Partial: 'bg-sky-50 text-sky-700 border-sky-200',
  Refunded: 'bg-slate-100 text-slate-600 border-slate-200',
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Low: 'bg-amber-50 text-amber-700 border-amber-200',
  Medium: 'bg-sky-50 text-sky-700 border-sky-200',
  'On Duty': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'On Break': 'bg-amber-50 text-amber-700 border-amber-200',
  'Off Duty': 'bg-slate-100 text-slate-500 border-slate-200',
  'In Surgery': 'bg-rose-50 text-rose-700 border-rose-200',
  'In Rounds': 'bg-sky-50 text-sky-700 border-sky-200',
  'Handed Over': 'bg-sky-50 text-sky-700 border-sky-200',
  Discharged: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Pending Ack': 'bg-amber-50 text-amber-700 border-amber-200',
};

const DOT_STYLES: Record<string, string> = {
  Emergency: 'bg-rose-500 animate-pulse',
  Critical: 'bg-rose-500 animate-pulse',
  Urgent: 'bg-amber-500',
  'Lab Ready': 'bg-sky-500',
  Normal: 'bg-emerald-500',
  Active: 'bg-teal-500',
  Resolved: 'bg-emerald-500',
  Completed: 'bg-emerald-500',
  Failed: 'bg-rose-500',
  'No Answer': 'bg-amber-500',
  'On Duty': 'bg-emerald-500',
  Available: 'bg-emerald-500',
  Occupied: 'bg-sky-500',
};

export function StatusBadge({
  status,
  dot = false,
  className,
}: {
  status: string;
  dot?: boolean;
  className?: string;
}) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const dotColor = DOT_STYLES[status] || 'bg-slate-400';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        style,
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotColor)} />}
      {status}
    </span>
  );
}
