'use client';

import { useState } from 'react';
import { Activity, CheckCircle2 } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { formatDateTime } from '@/lib/utils';

export function VitalsWorkspace({ initialPatientId }: { initialPatientId?: string }) {
  const { patients, vitals, recordVitals, currentUser } = useHospital();

  const [patientId, setPatientId] = useState(initialPatientId || patients[0]?.id || 'PAT-1001');
  const [systolic, setSystolic] = useState('120');
  const [diastolic, setDiastolic] = useState('78');
  const [heartRate, setHeartRate] = useState('74');
  const [temperature, setTemperature] = useState('98.5');
  const [spo2, setSpo2] = useState('99');
  const [respiratoryRate, setRespiratoryRate] = useState('16');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === patientId) || patients[0];
    recordVitals({
      patientId: patient.id,
      patientName: patient.name,
      recordedAt: new Date().toISOString(),
      recordedBy: currentUser.name,
      bloodPressure: `${systolic}/${diastolic}`,
      systolic: Number(systolic),
      diastolic: Number(diastolic),
      heartRate: Number(heartRate),
      temperature: Number(temperature),
      spo2: Number(spo2),
      respiratoryRate: Number(respiratoryRate),
      notes: notes.trim() || 'Routine ward vitals check',
    });
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Vitals Entry Workspace</h1>
        <p className="text-sm text-slate-500">
          Fast bedside entry — vitals sync instantly to the Doctor Profile & Patient Health Summary.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="clinical-card space-y-4 p-5 lg:col-span-5 h-fit">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Activity className="h-4 w-4 text-teal-600" />
            Record New Vitals
          </h2>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Select Patient</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="clinical-input"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.roomNumber ? `Room ${p.roomNumber}` : 'OPD'})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Systolic BP (mmHg)
              </label>
              <input
                type="number"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                min={50}
                max={260}
                className="clinical-input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Diastolic BP (mmHg)
              </label>
              <input
                type="number"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                min={30}
                max={160}
                className="clinical-input"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">HR (bpm)</label>
              <input
                type="number"
                value={heartRate}
                onChange={(e) => setHeartRate(e.target.value)}
                min={30}
                max={220}
                className="clinical-input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Temp (°F)</label>
              <input
                type="number"
                step="0.1"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
                min={92}
                max={108}
                className="clinical-input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">SpO2 (%)</label>
              <input
                type="number"
                value={spo2}
                onChange={(e) => setSpo2(e.target.value)}
                min={50}
                max={100}
                className="clinical-input"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Respiratory Rate (breaths/min)
            </label>
            <input
              type="number"
              value={respiratoryRate}
              onChange={(e) => setRespiratoryRate(e.target.value)}
              min={8}
              max={60}
              className="clinical-input"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Nursing Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Comfortable post saline rinse, zero dyspnea"
              className="clinical-input resize-none"
            />
          </div>

          <button type="submit" className="btn-primary w-full">
            <CheckCircle2 className="h-4 w-4" />
            Save & Sync to Doctor & Patient Portals
          </button>
        </form>

        <div className="clinical-card overflow-hidden lg:col-span-7">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h2 className="text-sm font-bold text-slate-900">
              Recent Vitals Feed ({vitals.length} records)
            </h2>
          </div>
          <div className="overflow-x-auto max-h-[560px]">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-3 py-3">BP</th>
                  <th className="px-3 py-3">HR</th>
                  <th className="px-3 py-3">Temp</th>
                  <th className="px-3 py-3">SpO2</th>
                  <th className="px-4 py-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vitals.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{v.patientName}</p>
                      <p className="text-[11px] text-slate-400">{v.notes}</p>
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-900">{v.bloodPressure}</td>
                    <td className="px-3 py-3 text-slate-700">{v.heartRate}</td>
                    <td className="px-3 py-3 text-slate-700">{v.temperature}°F</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          v.spo2 < 94
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {v.spo2}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      <p>{v.recordedBy}</p>
                      <p className="text-[10px] text-slate-400">{formatDateTime(v.recordedAt)}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
