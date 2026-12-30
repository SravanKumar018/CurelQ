'use client';

import { useMemo, useState } from 'react';
import { PhoneCall, Search, UserRound } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatShortDate, LANGUAGE_LABELS } from '@/lib/utils';
import type { TriageStatus } from '@/types';

export function PatientRoster({
  onSelectPatient,
}: {
  onSelectPatient: (patientId: string) => void;
}) {
  const { patients, vitals, openAICallModal } = useHospital();
  const [search, setSearch] = useState('');
  const [triageFilter, setTriageFilter] = useState<'All' | TriageStatus>('All');
  const [doctorFilter, setDoctorFilter] = useState<'all' | 'mine'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patients.filter((p) => {
      if (doctorFilter === 'mine' && p.assignedDoctorId !== 'DOC-1') return false;
      if (triageFilter !== 'All' && p.triageStatus !== triageFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.conditions.some((c) => c.name.toLowerCase().includes(q)) ||
        p.assignedDoctorName.toLowerCase().includes(q)
      );
    });
  }, [patients, search, triageFilter, doctorFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Patient Roster ({filtered.length} of {patients.length})
          </h1>
          <p className="text-sm text-slate-500">
            Search by patient name, MRN, active condition, or assigned doctor.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setDoctorFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              doctorFilter === 'all' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Patients ({patients.length})
          </button>
          <button
            type="button"
            onClick={() => setDoctorFilter('mine')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              doctorFilter === 'mine' ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            My Roster ({patients.filter((p) => p.assignedDoctorId === 'DOC-1').length})
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="clinical-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search John Doe, Chronic Sinusitis, MRN..."
            className="clinical-input pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Emergency', 'Urgent', 'Lab Ready', 'Routine', 'Normal'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTriageFilter(t)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                triageFilter === t
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="clinical-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Patient</th>
                <th className="px-4 py-3">Primary / Active Condition</th>
                <th className="px-4 py-3">Triage</th>
                <th className="px-4 py-3">Latest Vitals</th>
                <th className="px-4 py-3">Lang / Doctor</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((pat) => {
                const latest = vitals.find((v) => v.patientId === pat.id);
                const activeCond = pat.conditions.find((c) => c.status === 'Active');
                const resolvedCond = pat.conditions.find((c) => c.status === 'Resolved');
                return (
                  <tr key={pat.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectPatient(pat.id)}
                        className="flex items-center gap-3 text-left group"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-bold text-teal-700 group-hover:bg-teal-600 group-hover:text-white transition">
                          {pat.name
                            .split(' ')
                            .map((s) => s[0])
                            .slice(0, 2)
                            .join('')}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-teal-600">
                            {pat.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {pat.mrn} • {pat.age}y {pat.gender[0]} • {pat.bloodGroup}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      {activeCond ? (
                        <div>
                          <p className="font-medium text-slate-800">{activeCond.name}</p>
                          {resolvedCond && (
                            <p className="text-[11px] text-emerald-600">
                              Resolved: {resolvedCond.name}
                            </p>
                          )}
                        </div>
                      ) : resolvedCond ? (
                        <p className="text-xs font-medium text-emerald-700">
                          {resolvedCond.name} (Resolved)
                        </p>
                      ) : (
                        <span className="text-xs text-slate-400">Routine Care</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={pat.triageStatus} dot />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {latest ? (
                        <div>
                          <p className="font-medium text-slate-800">BP {latest.bloodPressure}</p>
                          <p>
                            HR {latest.heartRate} • SpO2 {latest.spo2}%
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400">Last visit {formatShortDate(pat.lastVisitDate)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-slate-800">{pat.assignedDoctorName}</p>
                      <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                        AI Voice: {LANGUAGE_LABELS[pat.preferredLanguage].name}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openAICallModal({ patient: pat })}
                          className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-700 hover:bg-teal-100"
                          title="Call Patient with Sarvam AI"
                        >
                          <PhoneCall className="h-3.5 w-3.5" />
                          AI Call
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectPatient(pat.id)}
                          className="btn-secondary py-1.5 px-2.5 text-xs"
                        >
                          <UserRound className="h-3.5 w-3.5" />
                          Profile
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-400">
                    No patients matched your search criteria.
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
