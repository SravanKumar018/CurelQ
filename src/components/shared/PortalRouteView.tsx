'use client';

import { useEffect } from 'react';
import { useHospital } from '@/context/HospitalContext';
import { IntegrationModal } from '@/components/shared/IntegrationModal';
import { AICallModal } from '@/components/shared/AICallModal';
import { ToastContainer } from '@/components/shared/ToastContainer';
import { PatientPortal } from '@/components/patient/PatientPortal';
import { DoctorPortal } from '@/components/doctor/DoctorPortal';
import { NursePortal } from '@/components/nurse/NursePortal';
import { AdminPortal } from '@/components/admin/AdminPortal';
import type { UserRole } from '@/types';

export function PortalRouteView({ portalRole }: { portalRole: UserRole }) {
  const { setCurrentPortalRole } = useHospital();

  useEffect(() => {
    setCurrentPortalRole(portalRole);
  }, [portalRole, setCurrentPortalRole]);

  return (
    <>
      {portalRole === 'patient' && <PatientPortal />}
      {portalRole === 'doctor' && <DoctorPortal />}
      {portalRole === 'nurse' && <NursePortal />}
      {portalRole === 'admin' && <AdminPortal />}

      <IntegrationModal />
      <AICallModal />
      <ToastContainer />
    </>
  );
}
