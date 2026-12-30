'use client';

import { useState } from 'react';
import {
  Bot,
  CalendarDays,
  FileText,
  HeartPulse,
  MessageCircle,
  Pill,
  X,
} from 'lucide-react';
import { AppShell, type NavItem } from '@/components/shared/AppShell';
import { useHospital } from '@/context/HospitalContext';
import { HealthSummary } from './HealthSummary';
import { MedicationsTab } from './MedicationsTab';
import { LabReportsTab } from './LabReportsTab';
import { AppointmentsTab } from './AppointmentsTab';
import { PatientAIAssistant } from './PatientAIAssistant';

export function PatientPortal() {
  const { patients, currentUser, activeTab, setActiveTab, prescriptions, labReports } = useHospital();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openBookingFlag, setOpenBookingFlag] = useState(false);

  const patient =
    patients.find((p) => p.id === currentUser.linkedEntityId) || patients[0];

  const activeMedsCount = prescriptions.filter(
    (p) => p.patientId === patient.id && p.status === 'Active'
  ).length;
  const readyLabsCount = labReports.filter(
    (l) => l.patientId === patient.id && l.status === 'Lab Ready'
  ).length;

  const navItems: NavItem[] = [
    { id: 'summary', label: 'Open Health Summary', icon: HeartPulse },
    { id: 'medications', label: 'Medications & Schedule', icon: Pill, badge: activeMedsCount },
    { id: 'labs', label: 'Lab Reports', icon: FileText, badge: readyLabsCount || undefined },
    { id: 'appointments', label: 'Appointments', icon: CalendarDays },
    { id: 'assistant', label: 'AI Care Assistant', icon: Bot },
  ];

  const handleOneClickBook = () => {
    setDrawerOpen(false);
    setOpenBookingFlag(true);
    setActiveTab('appointments');
  };

  return (
    <AppShell navItems={navItems} portalLabel="Patient Portal">
      {activeTab === 'summary' && <HealthSummary patient={patient} onNavigate={setActiveTab} />}
      {activeTab === 'medications' && <MedicationsTab patient={patient} />}
      {activeTab === 'labs' && <LabReportsTab patient={patient} />}
      {activeTab === 'appointments' && (
        <AppointmentsTab
          key={openBookingFlag ? 'booking-open' : 'booking-normal'}
          patient={patient}
          defaultOpenBooking={openBookingFlag}
        />
      )}
      {activeTab === 'assistant' && (
        <PatientAIAssistant patient={patient} onBookAppointment={handleOneClickBook} />
      )}

      {/* Floating Patient AI Assistant Drawer */}
      {activeTab !== 'assistant' && (
        <>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="fixed bottom-6 right-6 z-30 inline-flex items-center gap-2 rounded-full bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-elevated transition hover:bg-teal-700"
          >
            <MessageCircle className="h-5 w-5" />
            <span className="hidden sm:inline">AI Care Assistant</span>
          </button>

          {drawerOpen && (
            <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[1px]">
              <div className="relative flex h-full w-full max-w-md flex-col bg-white p-4 shadow-elevated">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">Quick AI Support</span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Close AI assistant drawer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <PatientAIAssistant
                    patient={patient}
                    onBookAppointment={handleOneClickBook}
                    compact
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
