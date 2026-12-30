'use client';

import { useMemo, useState } from 'react';
import { Download, FileAudio2, Search } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { downloadCSV, formatDateTime } from '@/lib/utils';
import type { AuditLog } from '@/types';

export function AuditLogsTab() {
  const { auditLogs, pushToast } = useHospital();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | AuditLog['category']>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (category !== 'All' && l.category !== category) return false;
      if (!q) return true;
      return (
        l.actor.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.target.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        (l.transcriptSnippet || '').toLowerCase().includes(q)
      );
    });
  }, [auditLogs, search, category]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">System & Audio Audit Logs</h1>
          <p className="text-sm text-slate-500">
            Searchable compliance log covering call audio, AI transcripts, user actions & billing events.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            downloadCSV(
              'medpulse_audit_logs.csv',
              filtered.map((l) => ({
                Timestamp: l.timestamp,
                Category: l.category,
                Actor: l.actor,
                Role: l.role,
                Action: l.action,
                Target: l.target,
                Details: l.details,
              }))
            );
            pushToast({ title: 'Audit logs CSV exported', variant: 'success' });
          }}
          className="btn-secondary"
        >
          <Download className="h-4 w-4" />
          Export Audit CSV
        </button>
      </div>

      <div className="clinical-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transcript, actor, call SID, invoice..."
            className="clinical-input pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Call Audio', 'AI Transcript', 'User Action', 'Financial', 'Clinical'] as const).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  category === cat
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>
      </div>

      <div className="clinical-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action & Target</th>
                <th className="px-4 py-3">Details / Transcript</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 align-top">
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                    {formatDateTime(log.timestamp)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 whitespace-nowrap">
                      {(log.category === 'Call Audio' || log.category === 'AI Transcript') && (
                        <FileAudio2 className="h-3 w-3 text-teal-600" />
                      )}
                      {log.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{log.actor}</p>
                    <p className="text-[10px] uppercase text-slate-400">{log.role}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">{log.action}</p>
                    <p className="text-[11px] text-teal-700">{log.target}</p>
                  </td>
                  <td className="px-4 py-3 max-w-md text-slate-600">
                    <p>{log.details}</p>
                    {log.transcriptSnippet && (
                      <p className="mt-1 rounded bg-slate-50 p-2 font-mono text-[11px] text-slate-500 border border-slate-100">
                        &ldquo;{log.transcriptSnippet}&rdquo;
                      </p>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-slate-400">
                    No audit records matched your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
