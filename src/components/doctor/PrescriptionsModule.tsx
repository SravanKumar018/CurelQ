'use client';

import { useState } from 'react';
import { Pencil, Pill, Plus, Trash2 } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { getTodayISO } from '@/lib/utils';
import type { Prescription } from '@/types';

export function PrescriptionsModule({ initialPatientId }: { initialPatientId?: string }) {
  const { patients, prescriptions, savePrescription, deletePrescription } = useHospital();

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [patientId, setPatientId] = useState(initialPatientId || patients[0]?.id || 'PAT-1001');
  const [medication, setMedication] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('Twice Daily');
  const [duration, setDuration] = useState('14 Days');
  const [morning, setMorning] = useState(true);
  const [afternoon, setAfternoon] = useState(false);
  const [night, setNight] = useState(true);
  const [timingNote, setTimingNote] = useState('After meals');
  const [instructions, setInstructions] = useState('');
  const [conditionTag, setConditionTag] = useState('Chronic Sinusitis');

  const resetForm = () => {
    setEditingId(undefined);
    setMedication('');
    setDosage('');
    setFrequency('Twice Daily');
    setDuration('14 Days');
    setMorning(true);
    setAfternoon(false);
    setNight(true);
    setTimingNote('After meals');
    setInstructions('');
  };

  const startEdit = (rx: Prescription) => {
    setEditingId(rx.id);
    setPatientId(rx.patientId);
    setMedication(rx.medication);
    setDosage(rx.dosage);
    setFrequency(rx.frequency);
    setDuration(rx.duration);
    setMorning(rx.schedule.morning);
    setAfternoon(rx.schedule.afternoon);
    setNight(rx.schedule.night);
    setTimingNote(rx.schedule.timingNote);
    setInstructions(rx.instructions);
    setConditionTag(rx.conditionTag || '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === patientId) || patients[0];
    savePrescription({
      id: editingId,
      patientId: patient.id,
      patientName: patient.name,
      doctorId: 'DOC-1',
      doctorName: 'Dr. Arjun Mehta',
      medication: medication.trim(),
      dosage: dosage.trim(),
      frequency,
      duration,
      schedule: { morning, afternoon, night, timingNote },
      instructions: instructions.trim() || 'Take as directed by physician.',
      conditionTag: conditionTag.trim() || 'General',
      prescribedDate: getTodayISO(),
      status: 'Active',
    });
    resetForm();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Prescriptions Module</h1>
        <p className="text-sm text-slate-500">
          Create, edit, and assign prescriptions — synced instantly to the Patient Portal.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <form onSubmit={handleSubmit} className="clinical-card space-y-4 p-5 lg:col-span-5 h-fit">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Pill className="h-4 w-4 text-teal-600" />
              {editingId ? `Edit Prescription (${editingId})` : 'New Prescription'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Cancel Edit
              </button>
            )}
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
                  {p.name} ({p.mrn})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Medicine / Spray
              </label>
              <input
                type="text"
                value={medication}
                onChange={(e) => setMedication(e.target.value)}
                placeholder="e.g., Amoxicillin"
                className="clinical-input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Dosage</label>
              <input
                type="text"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                placeholder="e.g., 500 mg Tablet"
                className="clinical-input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Frequency</label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="clinical-input"
              >
                <option>Once Daily</option>
                <option>Twice Daily</option>
                <option>Three Times Daily</option>
                <option>Every 8 Hours</option>
                <option>As Needed (PRN)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Duration</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g., 14 Days"
                className="clinical-input"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-600">
              Schedule Slots
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Morning', checked: morning, set: setMorning },
                { label: 'Afternoon', checked: afternoon, set: setAfternoon },
                { label: 'Night', checked: night, set: setNight },
              ].map((slot) => (
                <button
                  key={slot.label}
                  type="button"
                  onClick={() => slot.set(!slot.checked)}
                  className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                    slot.checked
                      ? 'border-teal-500 bg-teal-50 text-teal-700'
                      : 'border-slate-200 bg-white text-slate-500'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Timing Note</label>
              <input
                type="text"
                value={timingNote}
                onChange={(e) => setTimingNote(e.target.value)}
                className="clinical-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Condition Tag
              </label>
              <input
                type="text"
                value={conditionTag}
                onChange={(e) => setConditionTag(e.target.value)}
                className="clinical-input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Instructions</label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Patient guidance, warnings, or inhalation notes"
              className="clinical-input resize-none"
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            {editingId ? 'Save Changes' : 'Assign Prescription'}
          </button>
        </form>

        {/* Active Prescriptions List */}
        <div className="clinical-card overflow-hidden lg:col-span-7">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">
              All Issued Prescriptions ({prescriptions.length})
            </h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
            {prescriptions.map((rx) => (
              <div key={rx.id} className="p-4 flex items-start justify-between gap-3 hover:bg-slate-50/70">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{rx.medication}</p>
                    <StatusBadge status={rx.status} />
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-teal-700">
                    {rx.patientName} • {rx.dosage} • {rx.frequency} ({rx.duration})
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{rx.instructions}</p>
                  <div className="mt-1.5 flex gap-1 text-[10px] font-semibold">
                    {rx.schedule.morning && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">
                        Morning
                      </span>
                    )}
                    {rx.schedule.afternoon && (
                      <span className="rounded bg-sky-100 px-1.5 py-0.5 text-sky-800">
                        Afternoon
                      </span>
                    )}
                    {rx.schedule.night && (
                      <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-indigo-800">
                        Night
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 text-slate-400 font-normal">
                      {rx.conditionTag}
                    </span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(rx)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-600"
                    title="Edit prescription"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deletePrescription(rx.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete prescription"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
