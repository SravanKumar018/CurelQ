'use client';

import { useState } from 'react';
import { CreditCard, DollarSign, Download, Plus, Receipt, RotateCcw } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import { downloadCSV, formatCurrency, formatShortDate, getTodayISO } from '@/lib/utils';
import type { PaymentRecord, PaymentStatus } from '@/types';

export function FinancialsBilling() {
  const { payments, patients, auditLogs, addPayment, updatePaymentStatus, pushToast } =
    useHospital();
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [patientId, setPatientId] = useState(patients[0]?.id || 'PAT-1001');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('ENT & Head-Neck');
  const [amount, setAmount] = useState('4500');
  const [method, setMethod] = useState<PaymentRecord['method']>('UPI');
  const [status, setStatus] = useState<PaymentStatus>('Paid');

  const paidTotal = payments
    .filter((p) => p.status === 'Paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === 'Pending')
    .reduce((sum, p) => sum + p.amount, 0);
  const partialTotal = payments
    .filter((p) => p.status === 'Partial')
    .reduce((sum, p) => sum + p.amount, 0);
  const refundedTotal = payments
    .filter((p) => p.status === 'Refunded')
    .reduce((sum, p) => sum + p.amount, 0);

  const filtered = payments.filter((p) =>
    statusFilter === 'All' ? true : p.status === statusFilter
  );

  const finLogs = auditLogs.filter((l) => l.category === 'Financial');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = patients.find((p) => p.id === patientId) || patients[0];
    addPayment({
      patientId: pat.id,
      patientName: pat.name,
      description: description.trim() || 'Hospital Consultation & Diagnostics',
      department,
      amount: Number(amount),
      method,
      status,
      date: getTodayISO(),
      processedBy: 'Admin Billing Desk',
    });
    setDescription('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Financials & Billing</h1>
          <p className="text-sm text-slate-500">
            Track hospital revenue, invoices, payment methods, and financial audit trail.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              downloadCSV(
                'medpulse_payments.csv',
                payments.map((p) => ({
                  Invoice: p.invoiceNumber,
                  Patient: p.patientName,
                  Department: p.department,
                  AmountINR: p.amount,
                  Method: p.method,
                  Status: p.status,
                  Date: p.date,
                }))
              );
              pushToast({ title: 'Payments CSV exported', variant: 'success' });
            }}
            className="btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Record Payment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Collected (Paid)"
          value={formatCurrency(paidTotal)}
          trend="+12%"
          icon={DollarSign}
          tone="emerald"
        />
        <StatCard
          label="Pending Invoices"
          value={formatCurrency(pendingTotal)}
          icon={Receipt}
          tone="amber"
        />
        <StatCard
          label="Partial / TPA"
          value={formatCurrency(partialTotal)}
          icon={CreditCard}
          tone="sky"
        />
        <StatCard
          label="Refunded"
          value={formatCurrency(refundedTotal)}
          icon={RotateCcw}
          tone="slate"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(['All', 'Paid', 'Pending', 'Partial', 'Refunded'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              statusFilter === st
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Payments Table */}
      <div className="clinical-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Invoice</th>
                <th className="px-4 py-3">Patient & Service</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <p className="font-mono text-xs font-semibold text-slate-900">
                      {p.invoiceNumber}
                    </p>
                    <p className="text-[11px] text-slate-400">{p.processedBy}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{p.patientName}</p>
                    <p className="text-xs text-slate-500">
                      {p.description} • {p.department}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    {formatCurrency(p.amount)}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">{p.method}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {formatShortDate(p.date)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <select
                      value={p.status}
                      onChange={(e) =>
                        updatePaymentStatus(p.id, e.target.value as PaymentStatus)
                      }
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Partial">Partial</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Audit Trail */}
      <div className="clinical-card p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">
          Financial Audit Logs ({finLogs.length})
        </h2>
        <div className="space-y-2">
          {finLogs.slice(0, 6).map((log) => (
            <div
              key={log.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs"
            >
              <div>
                <span className="font-semibold text-slate-900">{log.action}</span>
                <span className="mx-1.5 text-slate-400">•</span>
                <span className="text-teal-700 font-medium">{log.target}</span>
                <p className="text-slate-500">{log.details}</p>
              </div>
              <StatusBadge status={log.actor} />
            </div>
          ))}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Payment" size="md">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Patient</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="clinical-input"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.mrn})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">
              Service Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., CT PNS Imaging + ENT Consultation"
              className="clinical-input"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="clinical-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Amount (INR)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min={1}
                className="clinical-input"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentRecord['method'])}
                className="clinical-input"
              >
                <option>UPI</option>
                <option>Card</option>
                <option>Insurance</option>
                <option>Net Banking</option>
                <option>Cash</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PaymentStatus)}
                className="clinical-input"
              >
                <option>Paid</option>
                <option>Pending</option>
                <option>Partial</option>
                <option>Refunded</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
