'use client';

import {
  Activity,
  AlertTriangle,
  BedDouble,
  Clock,
  DollarSign,
  PhoneCall,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useHospital } from '@/context/HospitalContext';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { DAILY_TREND_DATA, DEPARTMENT_LOAD_DATA, HOURLY_VOLUME_DATA } from '@/data/mockData';
import { formatCurrency } from '@/lib/utils';

export function AdminOverview() {
  const { patients, doctors, beds, payments, aiCalls, appointments } = useHospital();

  const totalRevenue = payments
    .filter((p) => p.status === 'Paid' || p.status === 'Partial')
    .reduce((acc, p) => acc + p.amount, 0);
  const occupiedBeds = beds.filter((b) => b.status === 'Occupied').length;
  const occupancyPct = Math.round((occupiedBeds / beds.length) * 100);
  const activeEmergencies = appointments.filter(
    (a) => a.triageStatus === 'Emergency' && a.status !== 'Completed'
  ).length;
  const completedCalls = aiCalls.filter((c) => c.status === 'Completed').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Hospital Operations & Analytics</h1>
        <p className="text-sm text-slate-500">
          Real-time patient volume, bed utilization, emergency status, and doctor performance metrics.
        </p>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(totalRevenue)}
          trend="+14.2%"
          sublabel="Collected & partial"
          icon={DollarSign}
          tone="emerald"
        />
        <StatCard
          label="Bed Occupancy"
          value={`${occupancyPct}%`}
          sublabel={`${occupiedBeds} of ${beds.length} beds occupied`}
          icon={BedDouble}
          tone="sky"
        />
        <StatCard
          label="Active Emergencies"
          value={activeEmergencies}
          sublabel="ER & ICU monitored"
          icon={AlertTriangle}
          tone="rose"
        />
        <StatCard
          label="AI Calls Completed"
          value={`${completedCalls}/${aiCalls.length}`}
          sublabel="Sarvam AI + Twilio"
          icon={PhoneCall}
          tone="teal"
        />
      </div>

      {/* Charts Row 1: Hourly Patient Volume + Daily Trend */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="clinical-card p-5 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Activity className="h-4 w-4 text-teal-600" />
                Hourly Patient Volume (Today)
              </h2>
              <p className="text-xs text-slate-500">OPD check-ins, emergencies & AI call confirmations</p>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700">
              Live
            </span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HOURLY_VOLUME_DATA}>
                <defs>
                  <linearGradient id="opdGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="opd"
                  name="OPD Visits"
                  stroke="#0d9488"
                  strokeWidth={2}
                  fill="url(#opdGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="aiCalls"
                  name="AI Voice Calls"
                  stroke="#0284c7"
                  strokeWidth={2}
                  fill="url(#aiGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="emergency"
                  name="Emergency"
                  stroke="#e11d48"
                  strokeWidth={2}
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="clinical-card p-5 xl:col-span-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-sky-600" />
              7-Day Visit Trend
            </h2>
            <p className="text-xs text-slate-500">Weekly patient throughput across departments</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DAILY_TREND_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="visits" name="Total Visits" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Department Load + Doctor Performance */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="clinical-card p-5 xl:col-span-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-600" />
              Department Load vs Capacity
            </h2>
            <p className="text-xs text-slate-500">Current utilization across specialties</p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEPARTMENT_LOAD_DATA} layout="vertical" margin={{ left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={100}
                  tick={{ fontSize: 11, fill: '#334155' }}
                />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="patients" name="Active" fill="#0284c7" radius={[0, 4, 4, 0]} />
                <Bar dataKey="capacity" name="Capacity" fill="#cbd5e1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="clinical-card overflow-hidden xl:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Doctor Performance Metrics</h2>
              <p className="text-xs text-slate-500">
                {patients.length} active patients distributed across {doctors.length} specialists
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Seen Today</th>
                  <th className="px-3 py-3">Avg Wait</th>
                  <th className="px-3 py-3">Completion</th>
                  <th className="px-3 py-3 text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{doc.name}</p>
                      <p className="text-[11px] text-slate-500">{doc.department} • {doc.room}</p>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge status={doc.status} dot />
                    </td>
                    <td className="px-3 py-3 font-semibold text-slate-800">
                      {doc.patientsSeenToday}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 text-slate-400" />
                        {doc.avgWaitTimeMin}m
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-500"
                            style={{ width: `${doc.completionRate}%` }}
                          />
                        </div>
                        <span className="font-medium text-slate-700">{doc.completionRate}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {doc.rating}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
