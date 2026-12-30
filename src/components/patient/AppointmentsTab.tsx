'use client';

import { useState } from 'react';
import { CalendarPlus, Clock, Stethoscope } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import { formatShortDate, getTodayISO } from '@/lib/utils';
import type { Patient } from '@/types';

export function AppointmentsTab({
  patient,
  defaultOpenBooking = false,
}: {
  patient: Patient;
  defaultOpenBooking?: boolean;
}) {
  const { appointments, doctors, bookAppointment } = useHospital();
  const [bookingOpen, setBookingOpen] = useState(defaultOpenBooking);
  const [doctorId, setDoctorId] = useState(patient.assignedDoctorId || doctors[0]?.id || 'DOC-1');
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState('11:30');
  const [complaint, setComplaint] = useState('');
  const [notes, setNotes] = useState('');

  const myAppointments = appointments
    .filter((a) => a.patientId === patient.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const upcoming = myAppointments.filter(
    (a) => a.status !== 'Completed' && a.status !== 'Cancelled'
  );
  const past = myAppointments.filter((a) => a.status === 'Completed' || a.status === 'Cancelled');

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const doc = doctors.find((d) => d.id === doctorId) || doctors[0];
    bookAppointment({
      patientId: patient.id,
      patientName: patient.name,
      doctorId: doc.id,
      doctorName: doc.name,
      department: doc.department,
      date,
      time,
      triageStatus: 'Routine',
      status: 'Scheduled',
      type: 'In-Person',
      chiefComplaint: complaint.trim() || 'Follow-up consultation',
      notes: notes.trim() || 'Booked via Patient Portal',
    });
    setBookingOpen(false);
    setComplaint('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Appointments</h1>
          <p className="text-sm text-slate-500">
            Track upcoming consultations, review visit notes, or schedule a new slot.
          </p>
        </div>
        <button type="button" onClick={() => setBookingOpen(true)} className="btn-primary">
          <CalendarPlus className="h-4 w-4" />
          Book Appointment
        </button>
      </div>

      {/* Upcoming */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-700">
          Upcoming Visits ({upcoming.length})
        </h2>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {upcoming.map((apt) => (
            <div key={apt.id} className="clinical-card p-5 border-l-4 border-l-teal-500">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <Stethoscope className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{apt.doctorName}</h3>
                    <p className="text-xs text-slate-500">{apt.department}</p>
                  </div>
                </div>
                <StatusBadge status={apt.status} dot />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-800">{apt.chiefComplaint}</p>
              {apt.notes && <p className="mt-1 text-xs text-slate-500">{apt.notes}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <Clock className="h-3.5 w-3.5 text-teal-600" />
                  {formatShortDate(apt.date)} at {apt.time}
                </span>
                <StatusBadge status={apt.triageStatus} />
              </div>
            </div>
          ))}
          {upcoming.length === 0 && (
            <div className="clinical-card col-span-2 p-8 text-center text-sm text-slate-500">
              No upcoming visits scheduled. Click <strong>Book Appointment</strong> to pick a time.
            </div>
          )}
        </div>
      </div>

      {/* Past */}
      <div className="clinical-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900">Past Visit History ({past.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Date & Time</th>
                <th className="px-4 py-3">Doctor & Dept</th>
                <th className="px-4 py-3">Chief Complaint</th>
                <th className="px-4 py-3">Visit Notes</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {past.map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 whitespace-nowrap">
                    <p className="font-medium text-slate-900">{formatShortDate(apt.date)}</p>
                    <p className="text-xs text-slate-500">{apt.time}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{apt.doctorName}</p>
                    <p className="text-xs text-slate-500">{apt.department}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{apt.chiefComplaint}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-xs">{apt.notes}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={apt.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Book Appointment Modal */}
      <Modal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        title="Book New Appointment"
        subtitle={`Scheduling for ${patient.name} (${patient.mrn})`}
        size="md"
      >
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Select Doctor</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              className="clinical-input"
            >
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} — {d.specialty} ({d.department})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Date</label>
              <input
                type="date"
                value={date}
                min={getTodayISO()}
                onChange={(e) => setDate(e.target.value)}
                className="clinical-input"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Time Slot</label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="clinical-input"
              >
                {['09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:30', '15:00', '16:00', '16:30'].map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Reason for Visit / Chief Complaint
            </label>
            <input
              type="text"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="e.g., Persistent sinus pressure, medication review"
              className="clinical-input"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Additional Notes (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share symptoms duration or questions for the doctor"
              className="clinical-input resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setBookingOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Confirm Appointment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
