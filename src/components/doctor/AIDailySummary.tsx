'use client';

import { useState } from 'react';
import { Copy, FileCheck2, Loader2, Sparkles } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { getTodayISO } from '@/lib/utils';

export function AIDailySummary() {
  const { appointments, prescriptions, patients, aiCalls, pushToast } = useHospital();
  const [generating, setGenerating] = useState(false);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  const today = getTodayISO();
  const todayVisits = appointments.filter((a) => a.date === today);
  const emergencyCount = todayVisits.filter((a) => a.triageStatus === 'Emergency').length;
  const completedCount = todayVisits.filter((a) => a.status === 'Completed').length;
  const labReadyCount = todayVisits.filter((a) => a.triageStatus === 'Lab Ready').length;
  const activeRx = prescriptions.filter((rx) => rx.status === 'Active');

  const keyDiagnoses = Array.from(
    new Set(
      patients
        .flatMap((p) => p.conditions.filter((c) => c.status === 'Active').map((c) => c.name))
    )
  ).slice(0, 6);

  const reportText = `MEDPULSE HOSPITAL — AI SHIFT SUMMARY REPORT (${today})
Prepared for: Dr. Arjun Mehta (ENT & Respiratory) & Incoming Shift Team
---------------------------------------------------------------------
1. PATIENT VOLUME
   • Total Today's Queue: ${todayVisits.length} patients
   • Completed Consultations: ${completedCount}
   • Emergency Escalations: ${emergencyCount} (ICU-101, ER-01, ER-02 monitored)
   • Lab Reports Ready for Sign-off: ${labReadyCount}

2. KEY ACTIVE DIAGNOSES
   ${keyDiagnoses.map((d) => `• ${d}`).join('\n   ')}

3. FEATURED PATIENT NOTE — John Doe (PAT-1001, A-204)
   • Active: Chronic Sinusitis (CT PNS shows 3.8mm maxillary mucosal thickening)
   • Past / Resolved: Sinus (acute viral episode resolved cleanly)
   • Treatment: Fluticasone nasal spray, saline lavage, Montelukast + Levocetirizine.

4. TREATMENTS & PRESCRIPTIONS ACTIVE
   • ${activeRx.length} active prescriptions synced to Patient Portals
   • ${aiCalls.filter((c) => c.status === 'Completed').length} multilingual AI voice reminders completed today

5. HANDOVER RECOMMENDATIONS
   • Prioritize nasal pack removal for Meenakshi Sundaram (A-205)
   • Review pure-tone audiometry with Venkatesh Rao (A-206)
   • Retry Tamil Sarvam AI reminder for Kavya Subramanian (SIP 486 busy)`;

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGeneratedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      pushToast({
        title: 'AI Daily Shift Summary generated',
        description: `Aggregated ${todayVisits.length} visits & ${activeRx.length} active Rx`,
        variant: 'success',
      });
    }, 650);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      pushToast({ title: 'Shift report copied to clipboard', variant: 'success' });
    } catch {
      pushToast({ title: 'Unable to copy automatically', variant: 'warning' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">AI Daily Shift Summary</h1>
          <p className="text-sm text-slate-500">
            One-click synthesis of patients seen, key diagnoses, active treatments, and handover notes.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={handleGenerate} disabled={generating} className="btn-primary">
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {generating ? 'Synthesizing...' : 'Generate AI Summary'}
          </button>
          <button type="button" onClick={handleCopy} className="btn-secondary">
            <Copy className="h-4 w-4" />
            Copy Report
          </button>
        </div>
      </div>

      {/* Metrics row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="clinical-card p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Patients Today</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{todayVisits.length}</p>
        </div>
        <div className="clinical-card p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Active Diagnoses</p>
          <p className="mt-1 text-2xl font-bold text-teal-700">{keyDiagnoses.length}</p>
        </div>
        <div className="clinical-card p-4">
          <p className="text-xs font-medium uppercase text-slate-500">Active Prescriptions</p>
          <p className="mt-1 text-2xl font-bold text-sky-700">{activeRx.length}</p>
        </div>
        <div className="clinical-card p-4">
          <p className="text-xs font-medium uppercase text-slate-500">AI Voice Follow-ups</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{aiCalls.length}</p>
        </div>
      </div>

      {/* Report preview */}
      <div className="clinical-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-teal-50 to-sky-50 px-5 py-3.5">
          <span className="flex items-center gap-2 text-sm font-semibold text-teal-900">
            <FileCheck2 className="h-4 w-4 text-teal-600" />
            Final Shift Report Preview
          </span>
          <span className="text-xs text-slate-500">
            {generatedAt ? `Generated at ${generatedAt}` : 'Live auto-populated draft'}
          </span>
        </div>
        <pre className="whitespace-pre-wrap p-6 font-mono text-xs leading-relaxed text-slate-800 bg-white">
          {reportText}
        </pre>
      </div>
    </div>
  );
}
