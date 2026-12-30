'use client';

import { useState } from 'react';
import { Activity, Clock, HeartPulse } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/utils';

export function AssignedPatients({
  onLogVitals,
}: {
  onLogVitals: (patientId: string) => void;
}) {
  const { patients, vitals, currentUser } = useHospital();
  const [showAll, setShowAll] = useState(false);

  const nurseId = currentUser.linkedEntityId || 'NUR-1';
  const assigned = showAll
    ? patients
    : patients.filter((p) => p.assignedNurseId === nurseId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Assigned Patients & Urgency</h1>
          <p className="text-sm text-slate-500">
            Care timelines and urgency tags synced with attending doctors.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setShowAll(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              !showAll ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            My Assigned ({patients.filter((p) => p.assignedNurseId === nurseId).length})
          </button>
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              showAll ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Hospital ({patients.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {assigned.map((pat) => {
          const latest = vitals.find((v) => v.patientId === pat.id);
          const active = pat.conditions.filter((c) => c.status !== 'Resolved');
          return (
            <div key={pat.id} className="clinical-card p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{pat.name}</h3>
                    <StatusBadge status={pat.triageStatus} dot />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {pat.mrn} • {pat.roomNumber ? `Room ${pat.roomNumber}/${pat.bedNumber}` : 'OPD'} • {pat.assignedDoctorName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onLogVitals(pat.id)}
                  className="btn-primary py-1.5 px-3 text-xs"
                >
                  <Activity className="h-3.5 w-3.5" />
                  Log Vitals
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {active.map((c) => (
                  <span
                    key={c.id}
                    className="rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800"
                  >
                    {c.name}
                  </span>
                ))}
              </div>

              <p className="text-xs text-slate-600">{pat.statusNote}</p>

              <div className="rounded-xl bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                {latest ? (
                  <>
                    <span className="flex items-center gap-1.5 font-medium text-slate-800">
                      <HeartPulse className="h-3.5 w-3.5 text-teal-600" />
                      BP {latest.bloodPressure} • HR {latest.heartRate} • Temp {latest.temperature}°F • SpO2 {latest.spo2}%
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="h-3 w-3" /> {formatDateTime(latest.recordedAt)}
                    </span>
                  </>
                ) : (
                  <span className="text-slate-400">No vitals logged yet today.</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
