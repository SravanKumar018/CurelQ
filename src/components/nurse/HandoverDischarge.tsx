'use client';

import { useState } from 'react';
import { ArrowRightLeft, Plus } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/utils';
import type { ShiftHandover } from '@/types';

export function HandoverDischarge() {
  const { handovers, addHandover, patients, currentUser } = useHospital();

  const [type, setType] = useState<ShiftHandover['type']>('Shift Handover');
  const [patientId, setPatientId] = useState(patients[0]?.id || 'PAT-1001');
  const [toStaff, setToStaff] = useState('Kiran Joseph, RN');
  const [conditionSummary, setConditionSummary] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId) || patients[0];
    addHandover({
      type,
      patientId: pat.id,
      patientName: pat.name,
      roomNumber: pat.roomNumber || 'OPD',
      fromStaff: currentUser.name,
      toStaff: type === 'Discharge' ? 'Outpatient Follow-up' : toStaff,
      ward: pat.ward || 'ENT Ward A',
      timestamp: new Date().toISOString(),
      conditionSummary: conditionSummary.trim() || pat.statusNote,
      notes: notes.trim(),
      status: type === 'Discharge' ? 'Discharged' : 'Handed Over',
    });
    setConditionSummary('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Handover & Discharge Tracker</h1>
        <p className="text-sm text-slate-500">
          Log shift-to-shift handovers, ward transfers, and patients discharged today.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="clinical-card space-y-4 p-5 lg:col-span-5 h-fit">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <ArrowRightLeft className="h-4 w-4 text-teal-600" />
            Record Handover / Discharge
          </h2>

          <div className="grid grid-cols-3 gap-2">
            {(['Shift Handover', 'Discharge', 'Transfer'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                  type === t
                    ? 'border-teal-600 bg-teal-50 text-teal-700'
                    : 'border-slate-200 bg-white text-slate-600'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Patient</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="clinical-input"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.roomNumber || 'OPD'})
                </option>
              ))}
            </select>
          </div>

          {type !== 'Discharge' && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Receiving Nurse / Unit
              </label>
              <input
                type="text"
                value={toStaff}
                onChange={(e) => setToStaff(e.target.value)}
                className="clinical-input"
                required
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Condition Summary
            </label>
            <input
              type="text"
              value={conditionSummary}
              onChange={(e) => setConditionSummary(e.target.value)}
              placeholder="e.g., Stable — ready for afternoon round"
              className="clinical-input"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Handover / Discharge Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pending meds, lab follow-ups, family counseling notes..."
              className="clinical-input resize-none"
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            Save {type} Entry
          </button>
        </form>

        <div className="space-y-3 lg:col-span-7">
          {handovers.map((h) => (
            <div key={h.id} className="clinical-card p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">{h.patientName}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {h.roomNumber} • {h.ward}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={h.status} dot />
                  <span className="text-[11px] text-slate-400">{formatDateTime(h.timestamp)}</span>
                </div>
              </div>
              <p className="text-xs font-semibold text-teal-700">{h.conditionSummary}</p>
              <p className="text-xs leading-relaxed text-slate-600">{h.notes}</p>
              <p className="pt-2 border-t border-slate-100 text-[11px] text-slate-500">
                <strong>From:</strong> {h.fromStaff} &nbsp;→&nbsp; <strong>To:</strong> {h.toStaff}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
