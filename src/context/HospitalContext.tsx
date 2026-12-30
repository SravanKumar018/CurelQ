'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  DEMO_USERS,
  INITIAL_AI_CALLS,
  INITIAL_APPOINTMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BEDS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_DOCTORS,
  INITIAL_HANDOVERS,
  INITIAL_LAB_REPORTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_NURSES,
  INITIAL_NURSE_TASKS,
  INITIAL_PATIENTS,
  INITIAL_PAYMENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_VITALS,
  INITIAL_WEBHOOKS,
} from '@/data/mockData';
import { isFirebaseConfigured } from '@/lib/firebase';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  buildInitials,
  getRoleFromClaims,
  isStrictAuthEnabled,
  ROLE_HOME_PATHS,
} from '@/lib/supabase/auth-helpers';
import {
  clearLocalCache,
  deleteDocument,
  loadCollection,
  saveCollection,
  syncCollectionToSupabase,
  upsertDocument,
} from '@/lib/repository';
import { generateId } from '@/lib/utils';
import type {
  AICallLog,
  Appointment,
  AuditLog,
  Bed,
  ChatMessage,
  Doctor,
  IntegrationConfig,
  LabReport,
  NotificationItem,
  Nurse,
  NurseTask,
  Patient,
  PaymentRecord,
  Prescription,
  ShiftHandover,
  ToastItem,
  UserProfile,
  UserRole,
  VitalRecord,
  VoiceLanguage,
  WebhookEventLog,
} from '@/types';

export interface AICallModalTarget {
  patient: Patient;
  defaultPurpose?: AICallLog['purpose'];
  defaultLanguage?: VoiceLanguage;
}

interface HospitalContextValue {
  // Auth & Navigation
  isAuthenticated: boolean;
  authLoading: boolean;
  authUserRole: UserRole;
  canSwitchRoles: boolean;
  currentRole: UserRole;
  currentUser: UserProfile;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setCurrentPortalRole: (role: UserRole) => void;
  loginAsRole: (role: UserRole) => void;
  switchRole: (role: UserRole) => void;
  logout: () => Promise<void>;

  // Entities
  patients: Patient[];
  doctors: Doctor[];
  nurses: Nurse[];
  appointments: Appointment[];
  vitals: VitalRecord[];
  prescriptions: Prescription[];
  labReports: LabReport[];
  beds: Bed[];
  nurseTasks: NurseTask[];
  handovers: ShiftHandover[];
  payments: PaymentRecord[];
  aiCalls: AICallLog[];
  webhooks: WebhookEventLog[];
  auditLogs: AuditLog[];
  chatMessages: ChatMessage[];
  notifications: NotificationItem[];

  // Integration & UI state
  integrations: IntegrationConfig;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  aiCallTarget: AICallModalTarget | null;
  openAICallModal: (target: AICallModalTarget) => void;
  closeAICallModal: () => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Mutations (all synced live across all 4 portals)
  addPatient: (patient: Omit<Patient, 'id' | 'mrn'>) => Patient;
  updatePatient: (id: string, patch: Partial<Patient>) => void;
  deletePatient: (id: string) => void;

  addDoctor: (doctor: Omit<Doctor, 'id'>) => Doctor;
  updateDoctor: (id: string, patch: Partial<Doctor>) => void;
  deleteDoctor: (id: string) => void;

  addNurse: (nurse: Omit<Nurse, 'id'>) => Nurse;
  updateNurse: (id: string, patch: Partial<Nurse>) => void;
  deleteNurse: (id: string) => void;

  bookAppointment: (input: Omit<Appointment, 'id'>) => Appointment;
  updateAppointment: (id: string, patch: Partial<Appointment>) => void;
  deleteAppointment: (id: string) => void;

  recordVitals: (input: Omit<VitalRecord, 'id'>) => VitalRecord;

  savePrescription: (input: Omit<Prescription, 'id'> & { id?: string }) => Prescription;
  deletePrescription: (id: string) => void;

  toggleNurseTask: (id: string) => void;
  addNurseTask: (input: Omit<NurseTask, 'id' | 'completed'>) => void;

  updateBed: (id: string, patch: Partial<Bed>) => void;
  addHandover: (input: Omit<ShiftHandover, 'id'>) => void;

  addPayment: (input: Omit<PaymentRecord, 'id' | 'invoiceNumber'>) => void;
  updatePaymentStatus: (id: string, status: PaymentRecord['status']) => void;

  addChatMessage: (input: Pick<ChatMessage, 'channel' | 'content' | 'priority'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  logAICallResult: (call: AICallLog, webhook?: WebhookEventLog) => void;
  addAuditLog: (input: Omit<AuditLog, 'id' | 'timestamp'>) => void;
  syncDemoDataToSupabase: () => Promise<void>;
  resetDemoData: () => void;
}

const DEFAULT_TAB_BY_ROLE: Record<UserRole, string> = {
  patient: 'summary',
  doctor: 'dashboard',
  nurse: 'wards',
  admin: 'overview',
};

const HospitalContext = createContext<HospitalContextValue | undefined>(undefined);

export function HospitalProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authProfile, setAuthProfile] = useState<UserProfile | null>(null);
  const [authUserRole, setAuthUserRole] = useState<UserRole>('patient');
  const [currentRole, setCurrentRole] = useState<UserRole>('doctor');
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [nurses, setNurses] = useState<Nurse[]>(INITIAL_NURSES);
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [vitals, setVitals] = useState<VitalRecord[]>(INITIAL_VITALS);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(INITIAL_PRESCRIPTIONS);
  const [labReports, setLabReports] = useState<LabReport[]>(INITIAL_LAB_REPORTS);
  const [beds, setBeds] = useState<Bed[]>(INITIAL_BEDS);
  const [nurseTasks, setNurseTasks] = useState<NurseTask[]>(INITIAL_NURSE_TASKS);
  const [handovers, setHandovers] = useState<ShiftHandover[]>(INITIAL_HANDOVERS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [aiCalls, setAiCalls] = useState<AICallLog[]>(INITIAL_AI_CALLS);
  const [webhooks, setWebhooks] = useState<WebhookEventLog[]>(INITIAL_WEBHOOKS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  const [hydrated, setHydrated] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiCallTarget, setAiCallTarget] = useState<AICallModalTarget | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationConfig>({
    supabaseConfigured: isSupabaseConfigured,
    firebaseConfigured: isFirebaseConfigured,
    sarvamConfigured: false,
    twilioConfigured: false,
    mode: isSupabaseConfigured
      ? 'Supabase Cloud'
      : isFirebaseConfigured
      ? 'Live Cloud'
      : 'Local Demo Fallback',
  });

  // Sync real Supabase Auth session & verified role claim from app_metadata
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    async function loadSessionClaims() {
      if (!supabase) return;
      try {
        const { data } = await supabase.auth.getClaims();
        const claims = data?.claims as Record<string, unknown> | undefined;
        if (!mounted) return;

        if (!claims?.sub) {
          setIsAuthenticated(false);
          setAuthProfile(null);
          setAuthLoading(false);
          return;
        }

        const role = getRoleFromClaims(claims);
        const email = String(claims.email || '');
        const userMeta = claims.user_metadata as Record<string, unknown> | undefined;
        const metaName = typeof userMeta?.full_name === 'string' ? userMeta.full_name.trim() : '';

        let profileName = metaName || email.split('@')[0] || DEMO_USERS[role].name;
        let profileTitle = DEMO_USERS[role].title;
        let profilePhone = DEMO_USERS[role].phone;
        let profileInitials = buildInitials(profileName);

        // Enrich display metadata from public.profiles if migration has been applied
        try {
          const { data: profileRow } = await supabase
            .from('profiles')
            .select('full_name, department, phone, avatar_initials')
            .eq('id', String(claims.sub))
            .maybeSingle();

          if (profileRow) {
            if (profileRow.full_name) {
              profileName = profileRow.full_name;
              profileInitials = profileRow.avatar_initials || buildInitials(profileRow.full_name);
            }
            if (profileRow.department) {
              profileTitle = `${role.charAt(0).toUpperCase() + role.slice(1)} • ${profileRow.department}`;
            }
            if (profileRow.phone) {
              profilePhone = profileRow.phone;
            }
          }
        } catch {
          // profiles table optional until auth_migration.sql is executed
        }

        if (!mounted) return;
        setAuthUserRole(role);
        setAuthProfile({
          id: String(claims.sub),
          name: profileName,
          email: email || DEMO_USERS[role].email,
          role,
          avatarInitials: profileInitials,
          title: profileTitle,
          phone: profilePhone,
          linkedEntityId: DEMO_USERS[role].linkedEntityId,
        });
        setIsAuthenticated(true);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    }

    loadSessionClaims();

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setAuthProfile(null);
        setAuthUserRole('patient');
      } else {
        loadSessionClaims();
      }
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Load persisted data (Supabase, Firestore, or localStorage fallback)
  useEffect(() => {
    let active = true;
    async function hydrate() {
      const [
        p, d, n, a, v, rx, lab, b, t, h, pay, calls, wh, aud, chat,
      ] = await Promise.all([
        loadCollection('patients', INITIAL_PATIENTS),
        loadCollection('doctors', INITIAL_DOCTORS),
        loadCollection('nurses', INITIAL_NURSES),
        loadCollection('appointments', INITIAL_APPOINTMENTS),
        loadCollection('vitals', INITIAL_VITALS),
        loadCollection('prescriptions', INITIAL_PRESCRIPTIONS),
        loadCollection('labReports', INITIAL_LAB_REPORTS),
        loadCollection('beds', INITIAL_BEDS),
        loadCollection('nurseTasks', INITIAL_NURSE_TASKS),
        loadCollection('handovers', INITIAL_HANDOVERS),
        loadCollection('payments', INITIAL_PAYMENTS),
        loadCollection('aiCalls', INITIAL_AI_CALLS),
        loadCollection('webhooks', INITIAL_WEBHOOKS),
        loadCollection('auditLogs', INITIAL_AUDIT_LOGS),
        loadCollection('chatMessages', INITIAL_CHAT_MESSAGES),
      ]);
      if (!active) return;
      setPatients(p);
      setDoctors(d);
      setNurses(n);
      setAppointments(a);
      setVitals(v);
      setPrescriptions(rx);
      setLabReports(lab);
      setBeds(b);
      setNurseTasks(t);
      setHandovers(h);
      setPayments(pay);
      setAiCalls(calls);
      setWebhooks(wh);
      setAuditLogs(aud);
      setChatMessages(chat);
      setHydrated(true);

      // Probe server integration status (no secret keys leaked)
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const status = (await res.json()) as {
            integrations: {
              supabase: boolean;
              firebase: boolean;
              sarvam: boolean;
              twilio: boolean;
            };
            mode: IntegrationConfig['mode'];
          };
          setIntegrations({
            supabaseConfigured: status.integrations.supabase || isSupabaseConfigured,
            firebaseConfigured: status.integrations.firebase || isFirebaseConfigured,
            sarvamConfigured: status.integrations.sarvam,
            twilioConfigured: status.integrations.twilio,
            mode: status.mode,
          });
        }
      } catch {
        // remain in local demo fallback mode
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  // Persist changes to local cache
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('patients', patients);
  }, [patients, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('doctors', doctors);
  }, [doctors, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('nurses', nurses);
  }, [nurses, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('appointments', appointments);
  }, [appointments, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('vitals', vitals);
  }, [vitals, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('prescriptions', prescriptions);
  }, [prescriptions, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('beds', beds);
  }, [beds, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('nurseTasks', nurseTasks);
  }, [nurseTasks, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('handovers', handovers);
  }, [handovers, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('payments', payments);
  }, [payments, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('aiCalls', aiCalls);
  }, [aiCalls, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('webhooks', webhooks);
  }, [webhooks, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('auditLogs', auditLogs);
  }, [auditLogs, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    saveCollection('chatMessages', chatMessages);
  }, [chatMessages, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = generateId('TST');
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
      setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const canSwitchRoles =
    !isStrictAuthEnabled() || !isSupabaseConfigured || authUserRole === 'admin';

  const currentUser: UserProfile = authProfile
    ? {
        ...authProfile,
        role: currentRole,
        linkedEntityId: DEMO_USERS[currentRole].linkedEntityId,
      }
    : DEMO_USERS[currentRole];

  const setCurrentPortalRole = useCallback((role: UserRole) => {
    setCurrentRole((prev) => {
      if (prev !== role) {
        setActiveTab(DEFAULT_TAB_BY_ROLE[role]);
      }
      return role;
    });
  }, []);

  const loginAsRole = useCallback(
    (role: UserRole) => {
      setCurrentRole(role);
      setActiveTab(DEFAULT_TAB_BY_ROLE[role]);
      setIsAuthenticated(true);
      router.push(ROLE_HOME_PATHS[role]);
      pushToast({
        title: `Opened ${role.charAt(0).toUpperCase() + role.slice(1)} Portal`,
        description: `Viewing as ${DEMO_USERS[role].name}`,
        variant: 'success',
      });
    },
    [pushToast, router]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      if (!canSwitchRoles) {
        pushToast({
          title: 'Role switch restricted',
          description: `Your Supabase account is assigned the ${authUserRole} role.`,
          variant: 'warning',
        });
        return;
      }
      setCurrentRole(role);
      setActiveTab(DEFAULT_TAB_BY_ROLE[role]);
      if (isSupabaseConfigured) {
        router.push(ROLE_HOME_PATHS[role]);
      }
      pushToast({
        title: `Switched to ${role.charAt(0).toUpperCase() + role.slice(1)} Portal`,
        description: `Viewing as ${authProfile?.name || DEMO_USERS[role].name}`,
        variant: 'info',
      });
    },
    [authProfile?.name, authUserRole, canSwitchRoles, pushToast, router]
  );

  const logout = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase && isStrictAuthEnabled()) {
      await supabase.auth.signOut();
      setIsAuthenticated(false);
      setAuthProfile(null);
      router.replace('/login');
      router.refresh();
      return;
    }
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsAuthenticated(false);
    setAuthProfile(null);
    router.push('/');
  }, [router]);

  const addAuditLog = useCallback((input: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const entry: AuditLog = {
      ...input,
      id: generateId('AUD'),
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev]);
    upsertDocument('auditLogs', entry);
  }, []);

  const addPatient = useCallback(
    (patient: Omit<Patient, 'id' | 'mrn'>): Patient => {
      const newPatient: Patient = {
        ...patient,
        id: generateId('PAT'),
        mrn: `MRN-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      };
      setPatients((prev) => [newPatient, ...prev]);
      upsertDocument('patients', newPatient);
      addAuditLog({
        category: 'User Action',
        actor: currentUser.name,
        role: currentRole,
        action: 'Registered Patient',
        target: `${newPatient.name} (${newPatient.id})`,
        details: `Assigned to ${newPatient.assignedDoctorName}. Triage: ${newPatient.triageStatus}.`,
      });
      pushToast({ title: 'Patient registered', description: newPatient.name, variant: 'success' });
      return newPatient;
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const updatePatient = useCallback(
    (id: string, patch: Partial<Patient>) => {
      setPatients((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const updated = { ...p, ...patch };
          upsertDocument('patients', updated);
          return updated;
        })
      );
      pushToast({ title: 'Patient record updated', variant: 'success' });
    },
    [pushToast]
  );

  const deletePatient = useCallback(
    (id: string) => {
      setPatients((prev) => prev.filter((p) => p.id !== id));
      deleteDocument('patients', id);
      pushToast({ title: 'Patient removed', variant: 'info' });
    },
    [pushToast]
  );

  const addDoctor = useCallback(
    (doctor: Omit<Doctor, 'id'>): Doctor => {
      const created: Doctor = { ...doctor, id: generateId('DOC') };
      setDoctors((prev) => [created, ...prev]);
      upsertDocument('doctors', created);
      pushToast({ title: 'Doctor added', description: created.name, variant: 'success' });
      return created;
    },
    [pushToast]
  );

  const updateDoctor = useCallback(
    (id: string, patch: Partial<Doctor>) => {
      setDoctors((prev) =>
        prev.map((d) => {
          if (d.id !== id) return d;
          const updated = { ...d, ...patch };
          upsertDocument('doctors', updated);
          return updated;
        })
      );
      pushToast({ title: 'Doctor updated', variant: 'success' });
    },
    [pushToast]
  );

  const deleteDoctor = useCallback(
    (id: string) => {
      setDoctors((prev) => prev.filter((d) => d.id !== id));
      deleteDocument('doctors', id);
      pushToast({ title: 'Doctor removed', variant: 'info' });
    },
    [pushToast]
  );

  const addNurse = useCallback(
    (nurse: Omit<Nurse, 'id'>): Nurse => {
      const created: Nurse = { ...nurse, id: generateId('NUR') };
      setNurses((prev) => [created, ...prev]);
      upsertDocument('nurses', created);
      pushToast({ title: 'Nurse added', description: created.name, variant: 'success' });
      return created;
    },
    [pushToast]
  );

  const updateNurse = useCallback(
    (id: string, patch: Partial<Nurse>) => {
      setNurses((prev) =>
        prev.map((n) => {
          if (n.id !== id) return n;
          const updated = { ...n, ...patch };
          upsertDocument('nurses', updated);
          return updated;
        })
      );
      pushToast({ title: 'Nurse updated', variant: 'success' });
    },
    [pushToast]
  );

  const deleteNurse = useCallback(
    (id: string) => {
      setNurses((prev) => prev.filter((n) => n.id !== id));
      deleteDocument('nurses', id);
      pushToast({ title: 'Nurse removed', variant: 'info' });
    },
    [pushToast]
  );

  const bookAppointment = useCallback(
    (input: Omit<Appointment, 'id'>): Appointment => {
      const created: Appointment = { ...input, id: generateId('APT') };
      setAppointments((prev) => [created, ...prev]);
      upsertDocument('appointments', created);
      setNotifications((prev) => [
        {
          id: generateId('NTF'),
          title: 'New Appointment Booked',
          message: `${created.patientName} with ${created.doctorName} on ${created.date} at ${created.time}`,
          time: 'Just now',
          type: 'info',
          read: false,
        },
        ...prev,
      ]);
      addAuditLog({
        category: 'Clinical',
        actor: currentUser.name,
        role: currentRole,
        action: 'Booked Appointment',
        target: `${created.patientName} (${created.id})`,
        details: `${created.doctorName} • ${created.date} at ${created.time} (${created.triageStatus})`,
      });
      pushToast({
        title: 'Appointment confirmed',
        description: `${created.doctorName} • ${created.date} at ${created.time}`,
        variant: 'success',
      });
      return created;
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const updateAppointment = useCallback(
    (id: string, patch: Partial<Appointment>) => {
      setAppointments((prev) =>
        prev.map((a) => {
          if (a.id !== id) return a;
          const updated = { ...a, ...patch };
          upsertDocument('appointments', updated);
          return updated;
        })
      );
      pushToast({ title: 'Appointment updated', variant: 'success' });
    },
    [pushToast]
  );

  const deleteAppointment = useCallback(
    (id: string) => {
      setAppointments((prev) => prev.filter((a) => a.id !== id));
      deleteDocument('appointments', id);
      pushToast({ title: 'Appointment cancelled', variant: 'info' });
    },
    [pushToast]
  );

  const recordVitals = useCallback(
    (input: Omit<VitalRecord, 'id'>): VitalRecord => {
      const entry: VitalRecord = { ...input, id: generateId('VIT') };
      setVitals((prev) => [entry, ...prev]);
      upsertDocument('vitals', entry);
      addAuditLog({
        category: 'Clinical',
        actor: input.recordedBy,
        role: currentRole,
        action: 'Recorded Vitals',
        target: `${input.patientName} (${input.patientId})`,
        details: `BP ${input.bloodPressure}, HR ${input.heartRate} bpm, Temp ${input.temperature}°F, SpO2 ${input.spo2}% — synced live.`,
      });
      pushToast({
        title: 'Vitals synced live',
        description: `${input.patientName} • BP ${input.bloodPressure} • SpO2 ${input.spo2}%`,
        variant: 'success',
      });
      return entry;
    },
    [addAuditLog, currentRole, pushToast]
  );

  const savePrescription = useCallback(
    (input: Omit<Prescription, 'id'> & { id?: string }): Prescription => {
      if (input.id) {
        const updated: Prescription = { ...(input as Prescription) };
        setPrescriptions((prev) => prev.map((rx) => (rx.id === input.id ? updated : rx)));
        upsertDocument('prescriptions', updated);
        pushToast({ title: 'Prescription updated', description: updated.medication, variant: 'success' });
        return updated;
      }
      const created: Prescription = { ...input, id: generateId('RX') };
      setPrescriptions((prev) => [created, ...prev]);
      upsertDocument('prescriptions', created);
      addAuditLog({
        category: 'Clinical',
        actor: currentUser.name,
        role: currentRole,
        action: 'Issued Prescription',
        target: `${created.patientName} (${created.id})`,
        details: `${created.medication} ${created.dosage} • ${created.frequency} (${created.duration})`,
      });
      pushToast({
        title: 'Prescription assigned',
        description: `Synced to ${created.patientName}'s Patient Portal`,
        variant: 'success',
      });
      return created;
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const deletePrescription = useCallback(
    (id: string) => {
      setPrescriptions((prev) => prev.filter((rx) => rx.id !== id));
      deleteDocument('prescriptions', id);
      pushToast({ title: 'Prescription removed', variant: 'info' });
    },
    [pushToast]
  );

  const toggleNurseTask = useCallback((id: string) => {
    setNurseTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const completed = !task.completed;
        const updated = {
          ...task,
          completed,
          completedAt: completed
            ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : undefined,
        };
        upsertDocument('nurseTasks', updated);
        return updated;
      })
    );
  }, []);

  const addNurseTask = useCallback(
    (input: Omit<NurseTask, 'id' | 'completed'>) => {
      const created: NurseTask = { ...input, id: generateId('TSK'), completed: false };
      setNurseTasks((prev) => [created, ...prev]);
      upsertDocument('nurseTasks', created);
      pushToast({ title: 'Task added to checklist', description: created.title, variant: 'success' });
    },
    [pushToast]
  );

  const updateBed = useCallback(
    (id: string, patch: Partial<Bed>) => {
      setBeds((prev) =>
        prev.map((b) => {
          if (b.id !== id) return b;
          const updated = { ...b, ...patch, lastUpdated: new Date().toISOString() };
          upsertDocument('beds', updated);
          return updated;
        })
      );
      pushToast({ title: 'Bed status updated', variant: 'success' });
    },
    [pushToast]
  );

  const addHandover = useCallback(
    (input: Omit<ShiftHandover, 'id'>) => {
      const created: ShiftHandover = { ...input, id: generateId('HND') };
      setHandovers((prev) => [created, ...prev]);
      upsertDocument('handovers', created);
      addAuditLog({
        category: 'Clinical',
        actor: input.fromStaff,
        role: currentRole,
        action: `${input.type} Logged`,
        target: `${input.patientName} (${input.roomNumber})`,
        details: input.notes,
      });
      pushToast({
        title: `${input.type} recorded`,
        description: input.patientName,
        variant: 'success',
      });
    },
    [addAuditLog, currentRole, pushToast]
  );

  const addPayment = useCallback(
    (input: Omit<PaymentRecord, 'id' | 'invoiceNumber'>) => {
      const created: PaymentRecord = {
        ...input,
        id: generateId('PAY'),
        invoiceNumber: `INV-2026-${Math.floor(4500 + Math.random() * 4000)}`,
      };
      setPayments((prev) => [created, ...prev]);
      upsertDocument('payments', created);
      addAuditLog({
        category: 'Financial',
        actor: currentUser.name,
        role: currentRole,
        action: 'Recorded Payment',
        target: created.invoiceNumber,
        details: `INR ${created.amount.toLocaleString('en-IN')} from ${created.patientName} via ${created.method} (${created.status})`,
      });
      pushToast({
        title: 'Payment recorded',
        description: `${created.invoiceNumber} • ${created.patientName}`,
        variant: 'success',
      });
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const updatePaymentStatus = useCallback(
    (id: string, status: PaymentRecord['status']) => {
      setPayments((prev) =>
        prev.map((p) => {
          if (p.id !== id) return p;
          const updated = { ...p, status };
          upsertDocument('payments', updated);
          return updated;
        })
      );
      addAuditLog({
        category: 'Financial',
        actor: currentUser.name,
        role: currentRole,
        action: 'Updated Invoice Status',
        target: id,
        details: `Payment status changed to ${status}`,
      });
      pushToast({ title: `Invoice marked ${status}`, variant: 'success' });
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const addChatMessage = useCallback(
    (input: Pick<ChatMessage, 'channel' | 'content' | 'priority'>) => {
      const msg: ChatMessage = {
        id: generateId('MSG'),
        senderId: currentUser.id,
        senderName: currentUser.name,
        senderRole: currentRole === 'patient' ? 'nurse' : currentRole,
        senderInitials: currentUser.avatarInitials,
        channel: input.channel,
        content: input.content,
        priority: input.priority,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, msg]);
      upsertDocument('chatMessages', msg);
    },
    [currentRole, currentUser]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const logAICallResult = useCallback(
    (call: AICallLog, webhook?: WebhookEventLog) => {
      setAiCalls((prev) => [call, ...prev]);
      upsertDocument('aiCalls', call);
      if (webhook) {
        setWebhooks((prev) => [webhook, ...prev]);
        upsertDocument('webhooks', webhook);
      }
      addAuditLog({
        category: call.status === 'Completed' ? 'AI Transcript' : 'Call Audio',
        actor: call.agentName,
        role: 'system',
        action: `AI Voice Call ${call.status}`,
        target: `${call.patientName} (${call.callSid.slice(0, 10)}...)`,
        details:
          call.failureReason ||
          `${call.language} • ${call.purpose} • Duration ${call.durationSec}s (${call.mockMode ? 'Mock Mode' : 'Live Twilio'})`,
        callSid: call.callSid,
        transcriptSnippet: call.transcript.slice(0, 180),
      });
      setNotifications((prev) => [
        {
          id: generateId('NTF'),
          title: `AI Call ${call.status}`,
          message: `${call.patientName} (${call.language}) — ${call.purpose}`,
          time: 'Just now',
          type: call.status === 'Completed' ? 'success' : 'warning',
          read: false,
        },
        ...prev,
      ]);
    },
    [addAuditLog]
  );

  const openAICallModal = useCallback((target: AICallModalTarget) => {
    setAiCallTarget(target);
  }, []);

  const closeAICallModal = useCallback(() => {
    setAiCallTarget(null);
  }, []);

  const syncDemoDataToSupabase = useCallback(async () => {
    const results = await Promise.all([
      syncCollectionToSupabase('patients', patients),
      syncCollectionToSupabase('doctors', doctors),
      syncCollectionToSupabase('nurses', nurses),
      syncCollectionToSupabase('appointments', appointments),
      syncCollectionToSupabase('vitals', vitals),
      syncCollectionToSupabase('prescriptions', prescriptions),
      syncCollectionToSupabase('labReports', labReports),
      syncCollectionToSupabase('beds', beds),
      syncCollectionToSupabase('nurseTasks', nurseTasks),
      syncCollectionToSupabase('handovers', handovers),
      syncCollectionToSupabase('payments', payments),
      syncCollectionToSupabase('aiCalls', aiCalls),
      syncCollectionToSupabase('webhooks', webhooks),
      syncCollectionToSupabase('auditLogs', auditLogs),
      syncCollectionToSupabase('chatMessages', chatMessages),
    ]);
    const errors = results.filter((r) => r.error).map((r) => r.error);
    const totalSynced = results.reduce((sum, r) => sum + r.synced, 0);
    if (errors.length) {
      pushToast({
        title: 'Supabase sync warning',
        description: errors[0],
        variant: 'warning',
      });
    } else {
      pushToast({
        title: 'Synced to Supabase!',
        description: `Upserted ${totalSynced} records across 15 Postgres tables.`,
        variant: 'success',
      });
    }
  }, [
    patients,
    doctors,
    nurses,
    appointments,
    vitals,
    prescriptions,
    labReports,
    beds,
    nurseTasks,
    handovers,
    payments,
    aiCalls,
    webhooks,
    auditLogs,
    chatMessages,
    pushToast,
  ]);

  const resetDemoData = useCallback(() => {
    clearLocalCache();
    setPatients(INITIAL_PATIENTS);
    setDoctors(INITIAL_DOCTORS);
    setNurses(INITIAL_NURSES);
    setAppointments(INITIAL_APPOINTMENTS);
    setVitals(INITIAL_VITALS);
    setPrescriptions(INITIAL_PRESCRIPTIONS);
    setLabReports(INITIAL_LAB_REPORTS);
    setBeds(INITIAL_BEDS);
    setNurseTasks(INITIAL_NURSE_TASKS);
    setHandovers(INITIAL_HANDOVERS);
    setPayments(INITIAL_PAYMENTS);
    setAiCalls(INITIAL_AI_CALLS);
    setWebhooks(INITIAL_WEBHOOKS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setNotifications(INITIAL_NOTIFICATIONS);
    pushToast({ title: 'Demo dataset restored', variant: 'info' });
  }, [pushToast]);

  return (
    <HospitalContext.Provider
      value={{
        isAuthenticated,
        authLoading,
        authUserRole,
        canSwitchRoles,
        currentRole,
        currentUser,
        activeTab,
        setActiveTab,
        setCurrentPortalRole,
        loginAsRole,
        switchRole,
        logout,
        patients,
        doctors,
        nurses,
        appointments,
        vitals,
        prescriptions,
        labReports,
        beds,
        nurseTasks,
        handovers,
        payments,
        aiCalls,
        webhooks,
        auditLogs,
        chatMessages,
        notifications,
        integrations,
        settingsOpen,
        setSettingsOpen,
        aiCallTarget,
        openAICallModal,
        closeAICallModal,
        toasts,
        pushToast,
        dismissToast,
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
        recordVitals,
        savePrescription,
        deletePrescription,
        toggleNurseTask,
        addNurseTask,
        updateBed,
        addHandover,
        addPayment,
        updatePaymentStatus,
        addChatMessage,
        markNotificationRead,
        markAllNotificationsRead,
        logAICallResult,
        addAuditLog,
        syncDemoDataToSupabase,
        resetDemoData,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) {
    throw new Error('useHospital must be used within a HospitalProvider');
  }
  return ctx;
}
