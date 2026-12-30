'use client';

import React, { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  HeartPulse,
  LogOut,
  Menu,
  Settings,
  X,
  RotateCcw,
} from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import type { UserRole } from '@/types';
import { cn } from '@/lib/utils';

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

const ROLE_SWITCHER_OPTIONS: { role: UserRole; label: string; short: string }[] = [
  { role: 'patient', label: 'Patient', short: 'Pat' },
  { role: 'doctor', label: 'Doctor', short: 'Doc' },
  { role: 'nurse', label: 'Nurse', short: 'Nur' },
  { role: 'admin', label: 'Admin', short: 'Adm' },
];

export function AppShell({
  navItems,
  portalLabel,
  children,
}: {
  navItems: NavItem[];
  portalLabel: string;
  children: React.ReactNode;
}) {
  const {
    currentRole,
    currentUser,
    canSwitchRoles,
    authUserRole,
    activeTab,
    setActiveTab,
    switchRole,
    logout,
    integrations,
    setSettingsOpen,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoData,
  } = useHospital();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0',
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-slate-900">MedPulse CRM</p>
              <p className="text-[11px] font-medium text-teal-600">{portalLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  active
                    ? 'bg-teal-50 text-teal-700 shadow-sm ring-1 ring-teal-200/70'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-teal-600' : 'text-slate-400')} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                      active
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom integration status & user card */}
        <div className="border-t border-slate-100 p-3 space-y-2.5">
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 text-left text-xs transition hover:border-teal-300 hover:bg-teal-50/40"
          >
            <div>
              <p className="font-semibold text-slate-700">Integrations</p>
              <p className="text-[11px] text-slate-500">
                {integrations.mode === 'Supabase Cloud'
                  ? 'Supabase Connected'
                  : integrations.mode === 'Live Cloud'
                  ? 'Cloud Keys Connected'
                  : 'Local Demo Fallback'}
              </p>
            </div>
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                integrations.mode === 'Local Demo Fallback' ? 'bg-amber-400' : 'bg-emerald-500'
              )}
            />
          </button>

          <div className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-xs font-bold text-teal-800">
              {currentUser.avatarInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">{currentUser.name}</p>
              <p className="truncate text-[11px] text-slate-500">{currentUser.title}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {navItems.find((n) => n.id === activeTab)?.label || portalLabel}
              </p>
              <p className="text-[11px] text-slate-500">
                MedPulse Multi-Specialty Hospital • Live Sync Enabled
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Role Switcher (admins & local demo mode) or Locked Role Pill */}
            {canSwitchRoles ? (
              <div
                className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1"
                title="Switch Portal View"
              >
                {ROLE_SWITCHER_OPTIONS.map((opt) => (
                  <button
                    key={opt.role}
                    type="button"
                    onClick={() => switchRole(opt.role)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-xs font-medium transition',
                      currentRole === opt.role
                        ? 'bg-white text-teal-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    <span className="hidden md:inline">{opt.label}</span>
                    <span className="md:hidden">{opt.short}</span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold capitalize text-teal-700">
                {authUserRole} Account
              </span>
            )}

            {/* Reset Demo Data */}
            <button
              type="button"
              onClick={resetDemoData}
              className="hidden rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 sm:inline-flex"
              title="Reset demo data"
              aria-label="Reset demo data"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            {/* Settings / Keys Modal */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              title="API & Firebase Integrations"
              aria-label="Open integrations settings"
            >
              <Settings className="h-4 w-4" />
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-20" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 z-30 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                      <span className="text-sm font-semibold text-slate-900">Notifications</span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-teal-600 hover:text-teal-700"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={cn(
                            'flex w-full items-start gap-2.5 px-4 py-3 text-left transition hover:bg-slate-50',
                            !n.read && 'bg-teal-50/40'
                          )}
                        >
                          <span
                            className={cn(
                              'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                              n.type === 'critical'
                                ? 'bg-rose-500'
                                : n.type === 'warning'
                                ? 'bg-amber-500'
                                : n.type === 'success'
                                ? 'bg-emerald-500'
                                : 'bg-sky-500'
                            )}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                            <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>
                            <p className="mt-1 text-[10px] text-slate-400">{n.time}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
