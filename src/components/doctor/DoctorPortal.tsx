'use client';

import { useState } from 'react';
import {
  LayoutDashboard,
  MessageSquare,
  Pill,
  Sparkles,
  Users,
} from 'lucide-react';
import { AppShell, type NavItem } from '@/components/shared/AppShell';
import { useHospital } from '@/context/HospitalContext';
import { DoctorDashboard } from './DoctorDashboard';
import { PatientRoster } from './PatientRoster';
import { PatientProfileView } from './PatientProfileView';
import { PrescriptionsModule } from './PrescriptionsModule';
import { AIDailySummary } from './AIDailySummary';
import { InternalStaffChat } from './InternalStaffChat';

export function DoctorPortal() {
  const { activeTab, setActiveTab, patients, appointments, chatMessages } = useHospital();
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [rxPatientId, setRxPatientId] = useState<string | undefined>(undefined);

  const urgentCount = appointments.filter(
    (a) => a.triageStatus === 'Emergency' || a.triageStatus === 'Urgent'
  ).length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard & Triage', icon: LayoutDashboard, badge: urgentCount },
    { id: 'roster', label: 'Patient Roster', icon: Users, badge: patients.length },
    { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
    { id: 'ai-summary', label: 'AI Daily Summary', icon: Sparkles },
    { id: 'chat', label: 'Internal Staff Chat', icon: MessageSquare, badge: chatMessages.length },
  ];

  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
  };

  const handleOpenRx = (patientId: string) => {
    setRxPatientId(patientId);
    setSelectedPatientId(null);
    setActiveTab('prescriptions');
  };

  return (
    <AppShell navItems={navItems} portalLabel="Doctor Portal">
      {selectedPatientId ? (
        <PatientProfileView
          patientId={selectedPatientId}
          onBack={() => setSelectedPatientId(null)}
          onOpenRx={handleOpenRx}
        />
      ) : (
        <>
          {activeTab === 'dashboard' && (
            <DoctorDashboard onSelectPatient={handleSelectPatient} />
          )}
          {activeTab === 'roster' && (
            <PatientRoster onSelectPatient={handleSelectPatient} />
          )}
          {activeTab === 'prescriptions' && (
            <PrescriptionsModule key={rxPatientId || 'default'} initialPatientId={rxPatientId} />
          )}
          {activeTab === 'ai-summary' && <AIDailySummary />}
          {activeTab === 'chat' && <InternalStaffChat />}
        </>
      )}
    </AppShell>
  );
}
