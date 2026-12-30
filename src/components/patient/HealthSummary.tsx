'use client';

import {
  Activity,
  CalendarDays,
  CheckCircle2,
  Droplets,
  FileText,
  Heart,
  Pill,
  ShieldAlert,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime, formatShortDate } from '@/lib/utils';
import type { Patient } from '@/types';

export function HealthSummary({
  patient,
  onNavigate,
}: {
  patient: Patient;
  onNavigate: (tab: string) => void;
}) {
  const { vitals, prescriptions, labReports, appointments } = useHospital();

  const patientVitals = vitals.filter((v) => v.patientId === patient.id);
  const latestVital = patientVitals[0];
  const activeMeds = prescriptions.filter((p) => p.patientId === patient.id && p.status === 'Active');
  const readyLabs = labReports.filter((l) => l.patientId === patient.id && l.status === 'Lab Ready');
  const recentVisits = appointments
    .filter((a) => a.patientId === patient.id)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  const activeConditions = patient.conditions.filter((c) => c.status !== 'Resolved');
  const resolvedConditions = patient.conditions.filter((c) => c.status === 'Resolved');

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="clinical-card overflow-hidden border-teal-200/70 bg-gradient-to-r from-teal-600 via-teal-600 to-sky-600 p-6 text-white">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium backdrop-blur">
                Open Health Summary
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
                {patient.mrn} • Blood Group {patient.bloodGroup}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">Welcome back, {patient.name}</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-teal-50/95">{patient.statusNote}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('appointments')}
                className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-teal-700 shadow-sm hover:bg-teal-50 transition"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => onNavigate('labs')}
                className="rounded-lg bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/30 hover:bg-white/25 transition"
              >
                View {readyLabs.length} Ready Lab Report{readyLabs.length === 1 ? '' : 's'}
              </button>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-white/15 px-6 py-4 backdrop-blur ring-1 ring-white/25">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-100">
              Health Index
            </span>
            <span className="mt-1 text-4xl font-bold">{patient.healthScore}</span>
            <span className="text-xs text-teal-100">/ 100 • Good</span>
          </div>
        </div>
      </div>

      {/* Vitals Snapshot */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Latest Vitals Snapshot</h2>
          {latestVital && (
            <span className="text-xs text-slate-500">
              Updated {formatDateTime(latestVital.recordedAt)} by {latestVital.recordedBy}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: 'Blood Pressure',
              value: latestVital ? `${latestVital.bloodPressure}` : '120/80',
              unit: 'mmHg',
              icon: Activity,
              tone: 'text-teal-600 bg-teal-50',
              status: 'Normal',
            },
            {
              label: 'Heart Rate',
              value: latestVital ? latestVital.heartRate : 72,
              unit: 'bpm',
              icon: Heart,
              tone: 'text-rose-600 bg-rose-50',
              status: 'Normal',
            },
            {
              label: 'Temperature',
              value: latestVital ? `${latestVital.temperature}°F` : '98.6°F',
              unit: 'oral',
              icon: Thermometer,
              tone: 'text-amber-600 bg-amber-50',
              status: 'Normal',
            },
            {
              label: 'Oxygen (SpO2)',
              value: latestVital ? `${latestVital.spo2}%` : '99%',
              unit: 'room air',
              icon: Wind,
              tone: 'text-sky-600 bg-sky-50',
              status: 'Normal',
            },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <div key={v.label} className="clinical-card p-4">
                <div className="flex items-center justify-between">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${v.tone}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <StatusBadge status={v.status} />
                </div>
                <p className="mt-3 text-xs font-medium text-slate-500">{v.label}</p>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="text-xl font-bold text-slate-900">{v.value}</span>
                  <span className="text-xs text-slate-400">{v.unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Conditions + Quick Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Conditions Card */}
        <div className="clinical-card p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Medical Conditions</h2>
              <p className="text-xs text-slate-500">Active diagnoses vs. resolved history</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-medium text-teal-700">
                {activeConditions.length} Active / Monitoring
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                {resolvedConditions.length} Resolved
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {patient.conditions.map((c) => (
              <div
                key={c.id}
                className={`rounded-xl border p-4 ${
                  c.status === 'Resolved'
                    ? 'border-emerald-200/80 bg-emerald-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {c.status === 'Resolved' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Droplets className="h-4 w-4 text-teal-600" />
                    )}
                    <h3 className="text-sm font-semibold text-slate-900">{c.name}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.status} dot />
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {c.severity}
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{c.notes}</p>
                <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
                  <span>Diagnosed: {formatShortDate(c.diagnosedDate)}</span>
                  {c.resolvedDate && (
                    <span className="text-emerald-700 font-medium">
                      Resolved: {formatShortDate(c.resolvedDate)}
                    </span>
                  )}
                  <span>By: {c.diagnosedBy}</span>
                </div>
              </div>
            ))}
          </div>

          {patient.allergies.length > 0 && (
            <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Recorded Allergies:</strong> {patient.allergies.join(', ')}
              </span>
            </div>
          )}
        </div>

        {/* Right column: Active Meds + Recent Visits */}
        <div className="space-y-6 lg:col-span-5">
          <div className="clinical-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Pill className="h-4 w-4 text-teal-600" />
                Active Medications
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('medications')}
                className="text-xs font-medium text-teal-600 hover:underline"
              >
                Full schedule
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {activeMeds.slice(0, 3).map((med) => (
                <div
                  key={med.id}
                  className="flex items-start justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{med.medication}</p>
                    <p className="text-xs text-slate-500">
                      {med.dosage} • {med.frequency}
                    </p>
                  </div>
                  <div className="flex gap-1 text-[10px] font-semibold">
                    {med.schedule.morning && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">M</span>
                    )}
                    {med.schedule.afternoon && (
                      <span className="rounded bg-sky-100 px-1.5 py-0.5 text-sky-800">A</span>
                    )}
                    {med.schedule.night && (
                      <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-indigo-800">N</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="clinical-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-sky-600" />
                Recent & Upcoming Visits
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('appointments')}
                className="text-xs font-medium text-teal-600 hover:underline"
              >
                View all
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {recentVisits.map((visit) => (
                <div
                  key={visit.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900">{visit.doctorName}</p>
                    <StatusBadge status={visit.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{visit.chiefComplaint}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {formatShortDate(visit.date)} at {visit.time} • {visit.department}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('labs')}
            className="clinical-card flex w-full items-center justify-between p-4 text-left transition hover:border-teal-300 hover:bg-teal-50/30"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Downloadable Lab Reports</p>
                <p className="text-xs text-slate-500">
                  {readyLabs.length} ready for review • 1-click PDF export
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-teal-600">Open →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
