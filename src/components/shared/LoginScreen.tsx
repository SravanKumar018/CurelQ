'use client';

import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BedDouble,
  HeartPulse,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import type { UserRole } from '@/types';
import { cn } from '@/lib/utils';

const ROLE_CARDS: {
  role: UserRole;
  title: string;
  person: string;
  subtitle: string;
  badge: string;
  icon: typeof User;
  accent: string;
}[] = [
  {
    role: 'patient',
    title: 'Patient Portal',
    person: 'John Doe (MRN-0101)',
    subtitle: 'Health summary, Chronic Sinusitis tracker, meds, PDF lab reports & AI assistant',
    badge: 'Self-Care',
    icon: User,
    accent: 'border-sky-200 hover:border-sky-400 hover:bg-sky-50/40',
  },
  {
    role: 'doctor',
    title: 'Doctor Portal',
    person: 'Dr. Arjun Mehta',
    subtitle: 'Triage queues, 24-patient roster, prescriptions, AI shift summary & voice calls',
    badge: 'Clinical',
    icon: Stethoscope,
    accent: 'border-teal-200 hover:border-teal-400 hover:bg-teal-50/40',
  },
  {
    role: 'nurse',
    title: 'Nurse Portal',
    person: 'Priya Nair, RN',
    subtitle: 'Ward & bed grid, rapid vitals sync, daily checklist & shift handover tracker',
    badge: 'Ward Ops',
    icon: BedDouble,
    accent: 'border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/40',
  },
  {
    role: 'admin',
    title: 'Admin Portal',
    person: 'Vikram Rao (COO)',
    subtitle: 'Billing, Recharts volume analytics, master CRUD, Sarvam AI & webhook logs',
    badge: 'Operations',
    icon: ShieldCheck,
    accent: 'border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50/40',
  },
];

export function LoginScreen() {
  const { loginAsRole, integrations } = useHospital();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    const emailMap: Record<UserRole, string> = {
      patient: 'john.doe@example.com',
      doctor: 'arjun.mehta@curelq.health',
      nurse: 'priya.nair@curelq.health',
      admin: 'vikram.rao@curelq.health',
    };
    setEmail(emailMap[role]);
    setPassword('••••••••••');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/50">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-10 px-6 py-10 lg:grid-cols-12">
        {/* Left brand panel */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-500 animate-pulse" />
            {integrations.mode} • Ready Out of the Box
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-sm">
              <HeartPulse className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">CurelQ</h1>
              <p className="text-sm text-slate-500">Hospital Management & Multilingual AI Voice</p>
            </div>
          </div>

          <h2 className="mt-8 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            Unified clinical workflows across{' '}
            <span className="text-teal-600">every hospital portal.</span>
          </h2>
          <p className="mt-4 max-w-lg text-base text-slate-600">
            Connect Patients, Doctors, Nurses, and Operations in real time with integrated{' '}
            <strong>Sarvam AI</strong> + <strong>Twilio</strong> multilingual calling in English,
            Telugu, Hindi, Tamil, Malayalam, Tenglish, and Hinglish.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="clinical-card p-3.5">
              <div className="flex items-center gap-2 text-teal-600">
                <Activity className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">4 Portals</span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-800">Role-Based Sync</p>
            </div>
            <div className="clinical-card p-3.5">
              <div className="flex items-center gap-2 text-sky-600">
                <PhoneCall className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">14 Languages</span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-800">Sarvam AI Voice</p>
            </div>
            <div className="clinical-card col-span-2 p-3.5 sm:col-span-1">
              <div className="flex items-center gap-2 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">Live Data</span>
              </div>
              <p className="mt-1 text-sm font-medium text-slate-800">24+ Patients Loaded</p>
            </div>
          </div>

          {/* Standard Login Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (selectedRole) {
                loginAsRole(selectedRole);
                return;
              }
              const lower = email.toLowerCase();
              const inferredRole: UserRole = lower.includes('admin') || lower.includes('vikram')
                ? 'admin'
                : lower.includes('nurse') || lower.includes('priya')
                ? 'nurse'
                : lower.includes('doc') || lower.includes('arjun') || lower.includes('dr.')
                ? 'doctor'
                : 'patient';
              loginAsRole(inferredRole);
            }}
            className="mt-8 clinical-card p-5 max-w-md"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@curelq.health"
                  className="clinical-input"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="clinical-input"
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn-primary mt-4 w-full py-2.5">
              {selectedRole
                ? `Sign in to ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Portal`
                : 'Sign In to CurelQ'}
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="mt-2.5 text-center text-[11px] text-slate-400">
              Select any portal card on the right for instant 1-click access.
            </p>
          </form>
        </div>

        {/* Right quick demo role cards */}
        <div className="lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Quick Demo Access (1-Click Portal Switch)
            </p>
            <span className="text-xs text-slate-400">Supabase Auth ready</span>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {ROLE_CARDS.map((card) => {
              const Icon = card.icon;
              const isSelected = selectedRole === card.role;
              return (
                <button
                  key={card.role}
                  type="button"
                  onClick={() => {
                    handleSelectRole(card.role);
                    loginAsRole(card.role);
                  }}
                  className={cn(
                    'group flex flex-col justify-between rounded-2xl border bg-white p-5 text-left shadow-card transition',
                    card.accent,
                    isSelected && 'ring-2 ring-teal-500/30'
                  )}
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition group-hover:bg-teal-600 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">{card.title}</h3>
                    <p className="text-xs font-medium text-teal-700">{card.person}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">{card.subtitle}</p>
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-teal-600">
                    Launch Portal
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
