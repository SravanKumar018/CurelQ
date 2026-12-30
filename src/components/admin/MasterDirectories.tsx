'use client';

import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import { formatShortDate, getTodayISO, LANGUAGE_LABELS } from '@/lib/utils';
import type { Appointment, Doctor, Nurse, Patient, TriageStatus, VoiceLanguage } from '@/types';

type DirectoryTab = 'patients' | 'doctors' | 'nurses' | 'appointments';

export function MasterDirectories() {
  const {
    patients,
    doctors,
    nurses,
    appointments,
    addPatient,
    updatePatient,
    deletePatient,
    addDoctor,
    updateDoctor,
    deleteDoctor,
    addNurse,
    updateNurse,
    deleteNurse,
    bookAppointment,
    updateAppointment,
    deleteAppointment,
  } = useHospital();

  const [tab, setTab] = useState<DirectoryTab>('patients');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Patient form state
  const [pName, setPName] = useState('');
  const [pAge, setPAge] = useState('35');
  const [pGender, setPGender] = useState<Patient['gender']>('Male');
  const [pPhone, setPPhone] = useState('+91 98480 ');
  const [pCondition, setPCondition] = useState('General Checkup');
  const [pTriage, setPTriage] = useState<TriageStatus>('Routine');
  const [pLang, setPLang] = useState<VoiceLanguage>('en-IN');

  // Doctor form state
  const [dName, setDName] = useState('');
  const [dSpecialty, setDSpecialty] = useState('');
  const [dDept, setDDept] = useState('ENT & Head-Neck');
  const [dRoom, setDRoom] = useState('OPD-210');
  const [dStatus, setDStatus] = useState<Doctor['status']>('Available');

  // Nurse form state
  const [nName, setNName] = useState('');
  const [nWard, setNWard] = useState('ENT Ward A');
  const [nShift, setNShift] = useState<Nurse['shift']>('Morning');
  const [nStatus, setNStatus] = useState<Nurse['status']>('On Duty');

  // Appointment form state
  const [aPatientId, setAPatientId] = useState(patients[0]?.id || 'PAT-1001');
  const [aDoctorId, setADoctorId] = useState(doctors[0]?.id || 'DOC-1');
  const [aDate, setADate] = useState(getTodayISO());
  const [aTime, setATime] = useState('11:00');
  const [aTriage, setATriage] = useState<TriageStatus>('Routine');
  const [aComplaint, setAComplaint] = useState('');

  const q = search.trim().toLowerCase();

  const openCreate = () => {
    setEditingId(null);
    setPName('');
    setDName('');
    setDSpecialty('');
    setNName('');
    setAComplaint('');
    setModalOpen(true);
  };

  const openEditPatient = (p: Patient) => {
    setEditingId(p.id);
    setPName(p.name);
    setPAge(String(p.age));
    setPGender(p.gender);
    setPPhone(p.phone);
    setPCondition(p.conditions[0]?.name || 'General');
    setPTriage(p.triageStatus);
    setPLang(p.preferredLanguage);
    setModalOpen(true);
  };

  const openEditDoctor = (d: Doctor) => {
    setEditingId(d.id);
    setDName(d.name);
    setDSpecialty(d.specialty);
    setDDept(d.department);
    setDRoom(d.room);
    setDStatus(d.status);
    setModalOpen(true);
  };

  const openEditNurse = (n: Nurse) => {
    setEditingId(n.id);
    setNName(n.name);
    setNWard(n.ward);
    setNShift(n.shift);
    setNStatus(n.status);
    setModalOpen(true);
  };

  const openEditAppointment = (a: Appointment) => {
    setEditingId(a.id);
    setAPatientId(a.patientId);
    setADoctorId(a.doctorId);
    setADate(a.date);
    setATime(a.time);
    setATriage(a.triageStatus);
    setAComplaint(a.chiefComplaint);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'patients') {
      if (editingId) {
        updatePatient(editingId, {
          name: pName,
          age: Number(pAge),
          gender: pGender,
          phone: pPhone,
          triageStatus: pTriage,
          preferredLanguage: pLang,
        });
      } else {
        addPatient({
          name: pName,
          age: Number(pAge),
          gender: pGender,
          bloodGroup: 'O+',
          phone: pPhone,
          email: `${pName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
          address: 'Hyderabad, India',
          emergencyContact: pPhone,
          insuranceProvider: 'Self Pay',
          preferredLanguage: pLang,
          triageStatus: pTriage,
          assignedDoctorId: doctors[0]?.id || 'DOC-1',
          assignedDoctorName: doctors[0]?.name || 'Dr. Arjun Mehta',
          assignedNurseId: nurses[0]?.id || 'NUR-1',
          assignedNurseName: nurses[0]?.name || 'Priya Nair, RN',
          lastVisitDate: getTodayISO(),
          allergies: [],
          healthScore: 84,
          statusNote: `Registered with ${pCondition}`,
          conditions: [
            {
              id: `CND-${Date.now()}`,
              name: pCondition,
              status: 'Active',
              diagnosedDate: getTodayISO(),
              severity: 'Mild',
              notes: 'Added via Admin Master Directory',
              diagnosedBy: doctors[0]?.name || 'Dr. Arjun Mehta',
            },
          ],
          records: [],
        });
      }
    } else if (tab === 'doctors') {
      if (editingId) {
        updateDoctor(editingId, {
          name: dName,
          specialty: dSpecialty,
          department: dDept,
          room: dRoom,
          status: dStatus,
        });
      } else {
        addDoctor({
          name: dName.startsWith('Dr.') ? dName : `Dr. ${dName}`,
          specialty: dSpecialty || 'General Medicine',
          department: dDept,
          email: `${dName.toLowerCase().replace(/[^a-z]+/g, '.')}@medpulse.health`,
          phone: '+91 98490 99000',
          experienceYears: 8,
          status: dStatus,
          room: dRoom,
          patientsSeenToday: 0,
          avgWaitTimeMin: 12,
          completionRate: 96,
          rating: 4.8,
          avatarInitials: dName.slice(0, 2).toUpperCase(),
        });
      }
    } else if (tab === 'nurses') {
      if (editingId) {
        updateNurse(editingId, {
          name: nName,
          ward: nWard,
          shift: nShift,
          status: nStatus,
        });
      } else {
        addNurse({
          name: nName.includes('RN') ? nName : `${nName}, RN`,
          ward: nWard,
          shift: nShift,
          email: `${nName.toLowerCase().replace(/[^a-z]+/g, '.')}@medpulse.health`,
          phone: '+91 97011 88000',
          status: nStatus,
          assignedBeds: 4,
          completedTasksToday: 0,
          totalTasksToday: 6,
          avatarInitials: nName.slice(0, 2).toUpperCase(),
        });
      }
    } else if (tab === 'appointments') {
      const pat = patients.find((p) => p.id === aPatientId) || patients[0];
      const doc = doctors.find((d) => d.id === aDoctorId) || doctors[0];
      if (editingId) {
        updateAppointment(editingId, {
          patientId: pat.id,
          patientName: pat.name,
          doctorId: doc.id,
          doctorName: doc.name,
          date: aDate,
          time: aTime,
          triageStatus: aTriage,
          chiefComplaint: aComplaint,
        });
      } else {
        bookAppointment({
          patientId: pat.id,
          patientName: pat.name,
          doctorId: doc.id,
          doctorName: doc.name,
          department: doc.department,
          date: aDate,
          time: aTime,
          triageStatus: aTriage,
          status: 'Scheduled',
          type: 'In-Person',
          chiefComplaint: aComplaint || 'Admin Scheduled Visit',
          notes: 'Created from Admin Master Directory',
        });
      }
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Directories (Full CRUD)</h1>
          <p className="text-sm text-slate-500">
            Create, edit, search, and remove records across Patients, Doctors, Nurses & Appointments.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add {tab.slice(0, -1).charAt(0).toUpperCase() + tab.slice(1, -1)}
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
          {(
            [
              { id: 'patients', label: `Patients (${patients.length})` },
              { id: 'doctors', label: `Doctors (${doctors.length})` },
              { id: 'nurses', label: `Nurses (${nurses.length})` },
              { id: 'appointments', label: `Appointments (${appointments.length})` },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSearch('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                tab === item.id ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="clinical-input pl-9"
          />
        </div>
      </div>

      <div className="clinical-card overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'patients' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Triage</th>
                  <th className="px-4 py-3">Language</th>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients
                  .filter(
                    (p) =>
                      !q ||
                      p.name.toLowerCase().includes(q) ||
                      p.mrn.toLowerCase().includes(q)
                  )
                  .map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{p.name}</p>
                        <p className="text-[11px] text-slate-400">
                          {p.mrn} • {p.age}y {p.gender}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{p.phone}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.triageStatus} dot />
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {LANGUAGE_LABELS[p.preferredLanguage].name}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{p.assignedDoctorName}</td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditPatient(p)}
                          className="rounded p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePatient(p.id)}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}

          {tab === 'doctors' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Room</th>
                  <th className="px-4 py-3">Seen Today</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors
                  .filter(
                    (d) =>
                      !q ||
                      d.name.toLowerCase().includes(q) ||
                      d.department.toLowerCase().includes(q)
                  )
                  .map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{d.name}</p>
                        <p className="text-[11px] text-slate-500">{d.specialty}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{d.department}</td>
                      <td className="px-4 py-3 text-slate-600">{d.room}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{d.patientsSeenToday}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={d.status} dot />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditDoctor(d)}
                          className="rounded p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDoctor(d.id)}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}

          {tab === 'nurses' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Nurse</th>
                  <th className="px-4 py-3">Ward</th>
                  <th className="px-4 py-3">Shift</th>
                  <th className="px-4 py-3">Beds</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {nurses
                  .filter(
                    (n) =>
                      !q ||
                      n.name.toLowerCase().includes(q) ||
                      n.ward.toLowerCase().includes(q)
                  )
                  .map((n) => (
                    <tr key={n.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{n.name}</p>
                        <p className="text-[11px] text-slate-500">{n.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{n.ward}</td>
                      <td className="px-4 py-3 text-slate-600">{n.shift}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{n.assignedBeds}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={n.status} dot />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditNurse(n)}
                          className="rounded p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNurse(n.id)}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}

          {tab === 'appointments' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date & Time</th>
                  <th className="px-4 py-3">Patient</th>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Complaint</th>
                  <th className="px-4 py-3">Triage / Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments
                  .filter(
                    (a) =>
                      !q ||
                      a.patientName.toLowerCase().includes(q) ||
                      a.doctorName.toLowerCase().includes(q)
                  )
                  .map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <p className="font-semibold text-slate-900">{formatShortDate(a.date)}</p>
                        <p className="text-[11px] text-slate-500">{a.time}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">{a.patientName}</td>
                      <td className="px-4 py-3 text-slate-600">{a.doctorName}</td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{a.chiefComplaint}</td>
                      <td className="px-4 py-3 space-x-1">
                        <StatusBadge status={a.triageStatus} />
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditAppointment(a)}
                          className="rounded p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteAppointment(a.id)}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Dynamic CRUD Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${editingId ? 'Edit' : 'Add'} ${tab.slice(0, -1)}`}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {tab === 'patients' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Full Name</label>
                <input
                  type="text"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="clinical-input"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Age</label>
                  <input
                    type="number"
                    value={pAge}
                    onChange={(e) => setPAge(e.target.value)}
                    className="clinical-input"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Gender</label>
                  <select
                    value={pGender}
                    onChange={(e) => setPGender(e.target.value as Patient['gender'])}
                    className="clinical-input"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label>
                  <input
                    type="text"
                    value={pPhone}
                    onChange={(e) => setPPhone(e.target.value)}
                    className="clinical-input"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Language</label>
                  <select
                    value={pLang}
                    onChange={(e) => setPLang(e.target.value as VoiceLanguage)}
                    className="clinical-input"
                  >
                    {(Object.keys(LANGUAGE_LABELS) as VoiceLanguage[]).map((code) => (
                      <option key={code} value={code}>
                        {LANGUAGE_LABELS[code].name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Condition</label>
                  <input
                    type="text"
                    value={pCondition}
                    onChange={(e) => setPCondition(e.target.value)}
                    className="clinical-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Triage</label>
                  <select
                    value={pTriage}
                    onChange={(e) => setPTriage(e.target.value as TriageStatus)}
                    className="clinical-input"
                  >
                    <option>Emergency</option>
                    <option>Urgent</option>
                    <option>Lab Ready</option>
                    <option>Routine</option>
                    <option>Normal</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {tab === 'doctors' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Name</label>
                <input
                  type="text"
                  value={dName}
                  onChange={(e) => setDName(e.target.value)}
                  className="clinical-input"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Specialty</label>
                  <input
                    type="text"
                    value={dSpecialty}
                    onChange={(e) => setDSpecialty(e.target.value)}
                    className="clinical-input"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Department</label>
                  <input
                    type="text"
                    value={dDept}
                    onChange={(e) => setDDept(e.target.value)}
                    className="clinical-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Room</label>
                  <input
                    type="text"
                    value={dRoom}
                    onChange={(e) => setDRoom(e.target.value)}
                    className="clinical-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
                  <select
                    value={dStatus}
                    onChange={(e) => setDStatus(e.target.value as Doctor['status'])}
                    className="clinical-input"
                  >
                    <option>Available</option>
                    <option>In Surgery</option>
                    <option>In Rounds</option>
                    <option>Off Duty</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {tab === 'nurses' && (
            <>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Name</label>
                <input
                  type="text"
                  value={nName}
                  onChange={(e) => setNName(e.target.value)}
                  className="clinical-input"
                  required
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Ward</label>
                  <input
                    type="text"
                    value={nWard}
                    onChange={(e) => setNWard(e.target.value)}
                    className="clinical-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Shift</label>
                  <select
                    value={nShift}
                    onChange={(e) => setNShift(e.target.value as Nurse['shift'])}
                    className="clinical-input"
                  >
                    <option>Morning</option>
                    <option>Afternoon</option>
                    <option>Night</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
                  <select
                    value={nStatus}
                    onChange={(e) => setNStatus(e.target.value as Nurse['status'])}
                    className="clinical-input"
                  >
                    <option>On Duty</option>
                    <option>On Break</option>
                    <option>Off Duty</option>
                  </select>
                </div>
              </div>
            </>
          )}

          {tab === 'appointments' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Patient</label>
                  <select
                    value={aPatientId}
                    onChange={(e) => setAPatientId(e.target.value)}
                    className="clinical-input"
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Doctor</label>
                  <select
                    value={aDoctorId}
                    onChange={(e) => setADoctorId(e.target.value)}
                    className="clinical-input"
                  >
                    {doctors.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Date</label>
                  <input
                    type="date"
                    value={aDate}
                    onChange={(e) => setADate(e.target.value)}
                    className="clinical-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Time</label>
                  <input
                    type="time"
                    value={aTime}
                    onChange={(e) => setATime(e.target.value)}
                    className="clinical-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Triage</label>
                  <select
                    value={aTriage}
                    onChange={(e) => setATriage(e.target.value as TriageStatus)}
                    className="clinical-input"
                  >
                    <option>Emergency</option>
                    <option>Urgent</option>
                    <option>Lab Ready</option>
                    <option>Routine</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Chief Complaint
                </label>
                <input
                  type="text"
                  value={aComplaint}
                  onChange={(e) => setAComplaint(e.target.value)}
                  className="clinical-input"
                  required
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Record
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
