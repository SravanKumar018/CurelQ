'use client';

import { CalendarClock, Stethoscope } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { getTodayISO } from '@/lib/utils';

export function NurseAppointments() {
  const { appointments, updateAppointment } = useHospital();
  const today = getTodayISO();
  const todayList = appointments
    .filter((a) => a.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Today&apos;s Ward Visits & Doctor Rounds</h1>
        <p className="text-sm text-slate-500">
          {todayList.length} scheduled visits & bedside rounds for today.
        </p>
      </div>

      <div className="clinical-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">Doctor & Type</th>
                <th className="px-4 py-3">Purpose / Notes</th>
                <th className="px-4 py-3">Urgency</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {todayList.map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 whitespace-nowrap font-semibold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarClock className="h-3.5 w-3.5 text-teal-600" />
                      {apt.time}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{apt.patientName}</td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-semibold text-slate-800 flex items-center gap-1">
                      <Stethoscope className="h-3 w-3 text-slate-400" /> {apt.doctorName}
                    </p>
                    <p className="text-slate-500">{apt.type} • {apt.department}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                    <p className="font-medium text-slate-800">{apt.chiefComplaint}</p>
                    <p className="text-slate-400">{apt.notes}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={apt.triageStatus} dot />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <select
                      value={apt.status}
                      onChange={(e) =>
                        updateAppointment(apt.id, {
                          status: e.target.value as typeof apt.status,
                        })
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700"
                    >
                      <option>Scheduled</option>
                      <option>Checked In</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
