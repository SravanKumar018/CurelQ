'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FlaskConical,
  PhoneCall,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { getTodayISO, LANGUAGE_LABELS } from '@/lib/utils';
import type { TriageStatus } from '@/types';

const TRIAGE_COLUMNS: {
  key: TriageStatus;
  title: string;
  desc: string;
  border: string;
  headerBg: string;
}[] = [
  {
    key: 'Emergency',
    title: 'Emergency',
    desc: 'Immediate intervention required',
    border: 'border-rose-200',
    headerBg: 'bg-rose-50/90 text-rose-800',
  },
  {
    key: 'Urgent',
    title: 'Urgent',
    desc: 'Prioritize next available slot',
    border: 'border-amber-200',
    headerBg: 'bg-amber-50/90 text-amber-800',
  },
  {
    key: 'Lab Ready',
    title: 'Lab Ready',
    desc: 'Diagnostics uploaded for review',
    border: 'border-sky-200',
    headerBg: 'bg-sky-50/90 text-sky-800',
  },
  {
    key: 'Routine',
    title: 'Routine',
    desc: 'Standard consultations & follow-ups',
    border: 'border-slate-200',
    headerBg: 'bg-slate-100/90 text-slate-800',
  },
];

export function DoctorDashboard({
  onSelectPatient,
}: {
  onSelectPatient: (patientId: string) => void;
}) {
  const { appointments, patients, updateAppointment, openAICallModal } = useHospital();
  const [scope, setScope] = useState<'all' | 'mine'>('all');

  const today = getTodayISO();
  const todayQueue = appointments.filter((a) => {
    const isToday = a.date === today;
    const matchesScope = scope === 'all' ? true : a.doctorId === 'DOC-1';
    return isToday && matchesScope;
  });

  const emergencyCount = todayQueue.filter((a) => a.triageStatus === 'Emergency').length;
  const urgentCount = todayQueue.filter((a) => a.triageStatus === 'Urgent').length;
  const labReadyCount = todayQueue.filter((a) => a.triageStatus === 'Lab Ready').length;
  const completedCount = todayQueue.filter((a) => a.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Clinical Triage Dashboard</h1>
          <p className="text-sm text-slate-500">
            Today&apos;s live appointment queue organized by acuity and diagnostic readiness.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              scope === 'all' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Hospital ({appointments.filter((a) => a.date === today).length})
          </button>
          <button
            type="button"
            onClick={() => setScope('mine')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              scope === 'mine' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            My Queue (Dr. Mehta)
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Emergency"
          value={emergencyCount}
          sublabel="Immediate action"
          icon={AlertTriangle}
          tone="rose"
        />
        <StatCard
          label="Urgent Cases"
          value={urgentCount}
          sublabel="Priority monitoring"
          icon={CalendarClock}
          tone="amber"
        />
        <StatCard
          label="Lab Ready"
          value={labReadyCount}
          sublabel="Reports to review"
          icon={FlaskConical}
          tone="sky"
        />
        <StatCard
          label="Completed Today"
          value={completedCount}
          sublabel={`of ${todayQueue.length} scheduled`}
          icon={UserCheck}
          tone="emerald"
        />
      </div>

      {/* Triage Queue Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {TRIAGE_COLUMNS.map((col) => {
          const items = todayQueue
            .filter((a) =>
              col.key === 'Routine'
                ? a.triageStatus === 'Routine' || a.triageStatus === 'Normal'
                : a.triageStatus === col.key
            )
            .sort((a, b) => a.time.localeCompare(b.time));

          return (
            <div key={col.key} className={`clinical-card overflow-hidden ${col.border}`}>
              <div className={`flex items-center justify-between border-b px-4 py-3 ${col.headerBg}`}>
                <div>
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    {col.title}
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-bold">
                      {items.length}
                    </span>
                  </h2>
                  <p className="text-[11px] opacity-80">{col.desc}</p>
                </div>
                <StatusBadge status={col.key} dot />
              </div>

              <div className="divide-y divide-slate-100">
                {items.map((apt) => {
                  const pat = patients.find((p) => p.id === apt.patientId);
                  return (
                    <div key={apt.id} className="p-4 transition hover:bg-slate-50/70">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => pat && onSelectPatient(pat.id)}
                              className="text-sm font-semibold text-slate-900 hover:text-teal-600 transition"
                            >
                              {apt.patientName}
                            </button>
                            <span className="text-xs font-medium text-slate-400">
                              {apt.time}
                            </span>
                            {pat && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                {LANGUAGE_LABELS[pat.preferredLanguage].short}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-700">{apt.chiefComplaint}</p>
                          <p className="mt-0.5 text-[11px] text-slate-500 flex items-center gap-1.5">
                            <Stethoscope className="h-3 w-3 text-slate-400" />
                            {apt.doctorName} • {apt.department}
                          </p>
                        </div>
                        <StatusBadge status={apt.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {pat && (
                          <button
                            type="button"
                            onClick={() => onSelectPatient(pat.id)}
                            className="btn-secondary py-1 px-2.5 text-xs"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5" />
                            Open Profile
                          </button>
                        )}
                        {pat && (
                          <button
                            type="button"
                            onClick={() =>
                              openAICallModal({
                                patient: pat,
                                defaultPurpose:
                                  col.key === 'Lab Ready' ? 'Lab Ready Alert' : 'Appointment Reminder',
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 hover:bg-teal-100 transition"
                          >
                            <PhoneCall className="h-3.5 w-3.5" />
                            Call with AI
                          </button>
                        )}
                        {apt.status !== 'Completed' && (
                          <button
                            type="button"
                            onClick={() => updateAppointment(apt.id, { status: 'Completed' })}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Complete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {items.length === 0 && (
                  <p className="p-6 text-center text-xs text-slate-400">
                    No patients currently in {col.title} queue.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
