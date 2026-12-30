'use client';

import { useState } from 'react';
import {
  Activity,
  ArrowRightLeft,
  BedDouble,
  CalendarClock,
  CheckSquare,
  Users,
} from 'lucide-react';
import { AppShell, type NavItem } from '@/components/shared/AppShell';
import { useHospital } from '@/context/HospitalContext';
import { WardBedGrid } from './WardBedGrid';
import { AssignedPatients } from './AssignedPatients';
import { VitalsWorkspace } from './VitalsWorkspace';
import { DailyTasksChecklist } from './DailyTasksChecklist';
import { NurseAppointments } from './NurseAppointments';
import { HandoverDischarge } from './HandoverDischarge';

export function NursePortal() {
  const { activeTab, setActiveTab, nurseTasks, beds } = useHospital();
  const [vitalsPatientId, setVitalsPatientId] = useState<string | undefined>(undefined);

  const pendingTasks = nurseTasks.filter((t) => !t.completed).length;
  const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;

  const navItems: NavItem[] = [
    { id: 'wards', label: 'Ward, Bed & Rooms', icon: BedDouble, badge: `${occupiedBeds}/${beds.length}` },
    { id: 'patients', label: 'Assigned Patients', icon: Users },
    { id: 'vitals', label: 'Vitals Workspace', icon: Activity },
    { id: 'tasks', label: 'Daily Tasks', icon: CheckSquare, badge: pendingTasks || undefined },
    { id: 'appointments', label: "Today's Rounds", icon: CalendarClock },
    { id: 'handovers', label: 'Handover & Discharge', icon: ArrowRightLeft },
  ];

  const handleLogVitals = (patientId: string) => {
    setVitalsPatientId(patientId);
    setActiveTab('vitals');
  };

  return (
    <AppShell navItems={navItems} portalLabel="Nurse Portal">
      {activeTab === 'wards' && <WardBedGrid />}
      {activeTab === 'patients' && <AssignedPatients onLogVitals={handleLogVitals} />}
      {activeTab === 'vitals' && (
        <VitalsWorkspace key={vitalsPatientId || 'default'} initialPatientId={vitalsPatientId} />
      )}
      {activeTab === 'tasks' && <DailyTasksChecklist />}
      {activeTab === 'appointments' && <NurseAppointments />}
      {activeTab === 'handovers' && <HandoverDischarge />}
    </AppShell>
  );
}
