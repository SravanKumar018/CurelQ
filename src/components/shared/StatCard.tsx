'use client';

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  tone?: 'teal' | 'sky' | 'rose' | 'amber' | 'emerald' | 'slate';
  trend?: string;
}

const TONE_MAP = {
  teal: 'bg-teal-50 text-teal-600 border-teal-100',
  sky: 'bg-sky-50 text-sky-600 border-sky-100',
  rose: 'bg-rose-50 text-rose-600 border-rose-100',
  amber: 'bg-amber-50 text-amber-600 border-amber-100',
  emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = 'teal',
  trend,
}: StatCardProps) {
  return (
    <div className="clinical-card p-5 transition hover:border-slate-300/90">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {(sublabel || trend) && (
            <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
              {trend && (
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-700">
                  {trend}
                </span>
              )}
              {sublabel && <span className="truncate">{sublabel}</span>}
            </div>
          )}
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', TONE_MAP[tone])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
