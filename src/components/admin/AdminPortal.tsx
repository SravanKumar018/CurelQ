'use client';

import {
  BarChart3,
  Database,
  DollarSign,
  PhoneCall,
  ScrollText,
} from 'lucide-react';
import { AppShell, type NavItem } from '@/components/shared/AppShell';
import { useHospital } from '@/context/HospitalContext';
import { AdminOverview } from './AdminOverview';
import { FinancialsBilling } from './FinancialsBilling';
import { MasterDirectories } from './MasterDirectories';
import { AIVoiceDashboard } from './AIVoiceDashboard';
import { AuditLogsTab } from './AuditLogsTab';

export function AdminPortal() {
  const { activeTab, aiCalls, auditLogs } = useHospital();

  const failedCalls = aiCalls.filter(
    (c) => c.status === 'Failed' || c.status === 'No Answer'
  ).length;

  const navItems: NavItem[] = [
    { id: 'overview', label: 'Analytics & Ops', icon: BarChart3 },
    { id: 'financials', label: 'Financials & Billing', icon: DollarSign },
    { id: 'directories', label: 'Master Directories', icon: Database },
    {
      id: 'ai-voice',
      label: 'AI Calls & Webhooks',
      icon: PhoneCall,
      badge: failedCalls || undefined,
    },
    { id: 'audit', label: 'System & Audio Logs', icon: ScrollText, badge: auditLogs.length },
  ];

  return (
    <AppShell navItems={navItems} portalLabel="Admin Portal">
      {activeTab === 'overview' && <AdminOverview />}
      {activeTab === 'financials' && <FinancialsBilling />}
      {activeTab === 'directories' && <MasterDirectories />}
      {activeTab === 'ai-voice' && <AIVoiceDashboard />}
      {activeTab === 'audit' && <AuditLogsTab />}
    </AppShell>
  );
}
