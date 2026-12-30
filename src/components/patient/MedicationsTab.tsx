'use client';

import { useState } from 'react';
import { Clock, Moon, Pill, Sun, Sunrise } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatShortDate } from '@/lib/utils';
import type { Patient } from '@/types';

export function MedicationsTab({ patient }: { patient: Patient }) {
  const { prescriptions } = useHospital();
  const [filter, setFilter] = useState<'All' | 'Active' | 'Completed'>('All');

  const meds = prescriptions
    .filter((p) => p.patientId === patient.id)
    .filter((p) => (filter === 'All' ? true : p.status === filter));

  const activeMeds = prescriptions.filter((p) => p.patientId === patient.id && p.status === 'Active');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Medications & Daily Schedule</h1>
          <p className="text-sm text-slate-500">
            Prescriptions synced directly from {patient.assignedDoctorName}
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {(['All', 'Active', 'Completed'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filter === tab ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Daily Time-of-Day Matrix */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            slot: 'Morning',
            time: '07:00 – 09:00 AM',
            icon: Sunrise,
            tone: 'border-amber-200 bg-amber-50/50 text-amber-800',
            items: activeMeds.filter((m) => m.schedule.morning),
          },
          {
            slot: 'Afternoon',
            time: '01:00 – 03:00 PM',
            icon: Sun,
            tone: 'border-sky-200 bg-sky-50/50 text-sky-800',
            items: activeMeds.filter((m) => m.schedule.afternoon),
          },
          {
            slot: 'Night',
            time: '08:30 – 10:00 PM',
            icon: Moon,
            tone: 'border-indigo-200 bg-indigo-50/50 text-indigo-800',
            items: activeMeds.filter((m) => m.schedule.night),
          },
        ].map((bucket) => {
          const Icon = bucket.icon;
          return (
            <div key={bucket.slot} className="clinical-card overflow-hidden">
              <div className={`flex items-center justify-between border-b px-4 py-3 ${bucket.tone}`}>
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span className="text-sm font-semibold">{bucket.slot}</span>
                </div>
                <span className="text-[11px] font-medium opacity-80">{bucket.time}</span>
              </div>
              <div className="space-y-2.5 p-4">
                {bucket.items.length === 0 ? (
                  <p className="py-3 text-center text-xs text-slate-400">No doses scheduled</p>
                ) : (
                  bucket.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-100 bg-slate-50/80 p-3"
                    >
                      <p className="text-sm font-semibold text-slate-900">{item.medication}</p>
                      <p className="text-xs text-teal-700 font-medium">{item.dosage}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{item.schedule.timingNote}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Detailed table */}
      <div className="clinical-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">Complete Prescription List</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Medication</th>
                <th className="px-4 py-3">Dosage & Frequency</th>
                <th className="px-4 py-3">Timing</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Condition</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meds.map((rx) => (
                <tr key={rx.id} className="hover:bg-slate-50/60 align-top">
                  <td className="px-5 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                        <Pill className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{rx.medication}</p>
                        <p className="mt-0.5 max-w-xs text-xs text-slate-500">{rx.instructions}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {rx.doctorName} • {formatShortDate(rx.prescribedDate)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-slate-800">{rx.dosage}</p>
                    <p className="text-xs text-slate-500">{rx.frequency}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {rx.schedule.morning && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700 border border-amber-200">
                          Morning
                        </span>
                      )}
                      {rx.schedule.afternoon && (
                        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700 border border-sky-200">
                          Afternoon
                        </span>
                      )}
                      {rx.schedule.night && (
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 border border-indigo-200">
                          Night
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" /> {rx.schedule.timingNote}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{rx.duration}</td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                      {rx.conditionTag || 'General'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={rx.status} dot />
                  </td>
                </tr>
              ))}
              {meds.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    No prescriptions matching this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
