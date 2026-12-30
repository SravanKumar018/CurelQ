'use client';

import { useState } from 'react';
import { BedDouble, LayoutGrid, List } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { StatCard } from '@/components/shared/StatCard';
import type { BedStatus } from '@/types';

export function WardBedGrid() {
  const { beds, updateBed } = useHospital();
  const [wardFilter, setWardFilter] = useState('All Wards');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const wards = ['All Wards', ...Array.from(new Set(beds.map((b) => b.ward)))];
  const filtered = beds.filter((b) => (wardFilter === 'All Wards' ? true : b.ward === wardFilter));

  const occupied = beds.filter((b) => b.status === 'Occupied').length;
  const available = beds.filter((b) => b.status === 'Available').length;
  const cleaning = beds.filter((b) => b.status === 'Cleaning').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Ward, Bed & Room Management</h1>
          <p className="text-sm text-slate-500">
            Live occupancy across ENT Ward A, ICU Care Unit, General Ward B, and Emergency Bay.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              viewMode === 'table' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Table
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total Beds" value={beds.length} icon={BedDouble} tone="slate" />
        <StatCard
          label="Occupied"
          value={occupied}
          sublabel={`${Math.round((occupied / beds.length) * 100)}% occupancy`}
          icon={BedDouble}
          tone="sky"
        />
        <StatCard label="Available" value={available} sublabel="Ready to assign" icon={BedDouble} tone="emerald" />
        <StatCard label="Cleaning / Prep" value={cleaning} sublabel="Housekeeping active" icon={BedDouble} tone="amber" />
      </div>

      {/* Ward Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {wards.map((ward) => (
          <button
            key={ward}
            type="button"
            onClick={() => setWardFilter(ward)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              wardFilter === ward
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {ward}
          </button>
        ))}
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((bed) => (
            <div
              key={bed.id}
              className={`clinical-card p-4 border-t-4 ${
                bed.triageStatus === 'Emergency'
                  ? 'border-t-rose-500'
                  : bed.status === 'Occupied'
                  ? 'border-t-sky-500'
                  : bed.status === 'Available'
                  ? 'border-t-emerald-500'
                  : bed.status === 'Cleaning'
                  ? 'border-t-amber-500'
                  : 'border-t-purple-500'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {bed.ward} • Floor {bed.floor}
                  </p>
                  <h3 className="text-base font-bold text-slate-900">
                    Room {bed.roomNumber} — {bed.bedNumber}
                  </h3>
                </div>
                <StatusBadge status={bed.status} dot />
              </div>

              {bed.status === 'Occupied' && bed.patientName ? (
                <div className="mt-3 rounded-xl bg-slate-50 p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">{bed.patientName}</p>
                    {bed.triageStatus && <StatusBadge status={bed.triageStatus} />}
                  </div>
                  <p className="text-xs text-slate-600">{bed.condition}</p>
                  <p className="text-[11px] text-slate-400">Nurse: {bed.assignedNurseName}</p>
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-slate-200 p-3 text-center text-xs text-slate-400">
                  {bed.status === 'Available'
                    ? 'Clean & ready for incoming patient'
                    : bed.status === 'Cleaning'
                    ? 'Sanitization in progress'
                    : 'Reserved for scheduled admission'}
                </div>
              )}

              <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {bed.type}
                </span>
                <select
                  value={bed.status}
                  onChange={(e) =>
                    updateBed(bed.id, { status: e.target.value as BedStatus })
                  }
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
                  aria-label={`Change status for ${bed.roomNumber} ${bed.bedNumber}`}
                >
                  <option value="Occupied">Occupied</option>
                  <option value="Available">Available</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Reserved">Reserved</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="clinical-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Ward / Room</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Patient & Condition</th>
                  <th className="px-4 py-3">Assigned Nurse</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((bed) => (
                  <tr key={bed.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-900">
                        {bed.roomNumber} / {bed.bedNumber}
                      </p>
                      <p className="text-xs text-slate-500">{bed.ward}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{bed.type}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={bed.status} dot />
                    </td>
                    <td className="px-4 py-3">
                      {bed.patientName ? (
                        <div>
                          <p className="font-medium text-slate-900">{bed.patientName}</p>
                          <p className="text-xs text-slate-500">{bed.condition}</p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {bed.assignedNurseName || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
