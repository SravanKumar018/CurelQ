'use client';

import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Paperclip,
  PhoneCall,
  Pill,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { downloadLabReportPDF } from '@/lib/pdf';
import { formatDateTime, formatShortDate, LANGUAGE_LABELS } from '@/lib/utils';

export function PatientProfileView({
  patientId,
  onBack,
  onOpenRx,
}: {
  patientId: string;
  onBack: () => void;
  onOpenRx: (patientId: string) => void;
}) {
  const { patients, vitals, labReports, prescriptions, appointments, openAICallModal, pushToast } =
    useHospital();

  const patient = patients.find((p) => p.id === patientId) || patients[0];
  const patVitals = vitals
    .filter((v) => v.patientId === patient.id)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  const patLabs = labReports.filter((l) => l.patientId === patient.id);
  const patRx = prescriptions.filter((rx) => rx.patientId === patient.id);
  const patVisits = appointments
    .filter((a) => a.patientId === patient.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const activeConditions = patient.conditions.filter((c) => c.status !== 'Resolved');
  const resolvedConditions = patient.conditions.filter((c) => c.status === 'Resolved');

  const chartData = [...patVitals]
    .reverse()
    .map((v) => ({
      time: new Date(v.recordedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      hr: v.heartRate,
      spo2: v.spo2,
      sys: v.systolic,
    }));

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to previous view
      </button>

      {/* Header card */}
      <div className="clinical-card p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-lg font-bold text-white shadow-sm">
              {patient.name
                .split(' ')
                .map((s) => s[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">{patient.name}</h1>
                <StatusBadge status={patient.triageStatus} dot />
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  {patient.mrn}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {patient.age} yrs • {patient.gender} • Blood Group {patient.bloodGroup} •{' '}
                {LANGUAGE_LABELS[patient.preferredLanguage].name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Phone: {patient.phone} • Room: {patient.ward ? `${patient.ward} (${patient.roomNumber}/${patient.bedNumber})` : 'Outpatient'} • Doctor: {patient.assignedDoctorName}
              </p>
              {patient.allergies.length > 0 && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                  Allergies: {patient.allergies.join(', ')}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openAICallModal({ patient })}
              className="btn-primary"
            >
              <PhoneCall className="h-4 w-4" />
              Call Patient with AI
            </button>
            <button
              type="button"
              onClick={() => onOpenRx(patient.id)}
              className="btn-secondary"
            >
              <Pill className="h-4 w-4 text-teal-600" />
              Prescribe Medication
            </button>
          </div>
        </div>
      </div>

      {/* Active vs Resolved Conditions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="clinical-card p-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Stethoscope className="h-4 w-4 text-teal-600" />
            Active & Monitoring Conditions ({activeConditions.length})
          </h2>
          <div className="mt-3 space-y-2.5">
            {activeConditions.map((c) => (
              <div key={c.id} className="rounded-xl border border-teal-100 bg-teal-50/40 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{c.name}</span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={c.status} />
                    <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 border border-slate-200">
                      {c.severity}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{c.notes}</p>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Diagnosed {formatShortDate(c.diagnosedDate)} by {c.diagnosedBy}
                </p>
              </div>
            ))}
            {activeConditions.length === 0 && (
              <p className="text-xs text-slate-400 py-4 text-center">No active conditions logged.</p>
            )}
          </div>
        </div>

        <div className="clinical-card p-5">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Past / Resolved Conditions ({resolvedConditions.length})
          </h2>
          <div className="mt-3 space-y-2.5">
            {resolvedConditions.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{c.name}</span>
                  <StatusBadge status="Resolved" dot />
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{c.notes}</p>
                <p className="mt-1.5 text-[11px] text-emerald-700 font-medium">
                  Diagnosed {formatShortDate(c.diagnosedDate)} • Resolved{' '}
                  {c.resolvedDate ? formatShortDate(c.resolvedDate) : 'Earlier'}
                </p>
              </div>
            ))}
            {resolvedConditions.length === 0 && (
              <p className="text-xs text-slate-400 py-4 text-center">No resolved conditions recorded.</p>
            )}
          </div>
        </div>
      </div>

      {/* Vitals Tracker + Chart */}
      <div className="clinical-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Activity className="h-4 w-4 text-sky-600" />
            Vitals Tracker & History (Synced with Nurse Workspace)
          </h2>
          {patVitals[0] && (
            <span className="text-xs text-slate-500">
              Latest: BP <strong>{patVitals[0].bloodPressure}</strong> • HR{' '}
              <strong>{patVitals[0].heartRate}</strong> • Temp{' '}
              <strong>{patVitals[0].temperature}°F</strong> • SpO2{' '}
              <strong>{patVitals[0].spo2}%</strong>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="h-52 lg:col-span-6">
            {chartData.length >= 2 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="sys" name="Systolic BP" stroke="#0d9488" strokeWidth={2} />
                  <Line type="monotone" dataKey="hr" name="Heart Rate" stroke="#0284c7" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                Record 2+ vital entries in Nurse Workspace to plot trend chart.
              </div>
            )}
          </div>

          <div className="overflow-x-auto lg:col-span-6">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold text-slate-500">
                <tr>
                  <th className="px-3 py-2">Recorded</th>
                  <th className="px-3 py-2">BP</th>
                  <th className="px-3 py-2">HR</th>
                  <th className="px-3 py-2">Temp</th>
                  <th className="px-3 py-2">SpO2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patVitals.slice(0, 5).map((v) => (
                  <tr key={v.id}>
                    <td className="px-3 py-2 text-slate-600">{formatDateTime(v.recordedAt)}</td>
                    <td className="px-3 py-2 font-semibold text-slate-900">{v.bloodPressure}</td>
                    <td className="px-3 py-2 text-slate-700">{v.heartRate} bpm</td>
                    <td className="px-3 py-2 text-slate-700">{v.temperature}°F</td>
                    <td className="px-3 py-2 font-medium text-sky-700">{v.spo2}%</td>
                  </tr>
                ))}
                {patVitals.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                      No vitals recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Clinical Timeline + Lab Reports */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="clinical-card p-5 lg:col-span-7">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            Clinical Timeline, Visit Dates & Records
          </h2>
          <div className="space-y-3">
            {patient.records.map((rec) => (
              <div key={rec.id} className="relative rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-teal-700">
                    {rec.type} • {formatShortDate(rec.date)}
                  </span>
                  <span className="text-[11px] text-slate-500">{rec.doctorName}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">{rec.diagnosis}</p>
                <p className="mt-0.5 text-xs text-slate-500">Chief complaint: {rec.chiefComplaint}</p>
                <p className="mt-1.5 text-xs text-slate-700">{rec.notes}</p>
                {rec.attachments && rec.attachments.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {rec.attachments.map((file) => (
                      <span
                        key={file}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                      >
                        <Paperclip className="h-3 w-3" />
                        {file}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {patVisits.slice(0, 3).map((v) => (
              <div key={v.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    {formatShortDate(v.date)} • {v.time}
                  </span>
                  <StatusBadge status={v.status} />
                </div>
                <p className="mt-1 text-xs font-medium text-slate-700">{v.chiefComplaint}</p>
                <p className="text-[11px] text-slate-500">{v.notes}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="clinical-card p-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <FileText className="h-4 w-4 text-sky-600" />
              Lab Reports ({patLabs.length})
            </h2>
            <div className="space-y-2.5">
              {patLabs.map((lab) => (
                <div key={lab.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{lab.testName}</p>
                      <p className="text-[11px] text-slate-500">{formatShortDate(lab.date)}</p>
                    </div>
                    <StatusBadge status={lab.status} />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-600">{lab.summary}</p>
                  <button
                    type="button"
                    onClick={() => {
                      downloadLabReportPDF(lab, patient);
                      pushToast({ title: 'PDF exported', description: lab.testName, variant: 'success' });
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-600 hover:underline"
                  >
                    <Download className="h-3 w-3" />
                    Download PDF Report
                  </button>
                </div>
              ))}
              {patLabs.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">No lab reports uploaded.</p>
              )}
            </div>
          </div>

          <div className="clinical-card p-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <Pill className="h-4 w-4 text-teal-600" />
              Active Prescriptions ({patRx.filter((r) => r.status === 'Active').length})
            </h2>
            <div className="space-y-2">
              {patRx.map((rx) => (
                <div
                  key={rx.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{rx.medication}</p>
                    <p className="text-slate-500">
                      {rx.dosage} • {rx.frequency}
                    </p>
                  </div>
                  <StatusBadge status={rx.status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
