'use client';

import { useState } from 'react';
import { Download, Eye, FileText, FlaskConical } from 'lucide-react';
import { useHospital } from '@/context/HospitalContext';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import { downloadLabReportPDF } from '@/lib/pdf';
import { formatShortDate } from '@/lib/utils';
import type { LabReport, Patient } from '@/types';

export function LabReportsTab({ patient }: { patient: Patient }) {
  const { labReports, pushToast } = useHospital();
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);

  const reports = labReports.filter((r) => r.patientId === patient.id);

  const handleDownload = (report: LabReport) => {
    downloadLabReportPDF(report, patient);
    pushToast({
      title: 'PDF Report Downloaded',
      description: `${report.testName} (${report.id})`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Lab Reports & Diagnostics</h1>
          <p className="text-sm text-slate-500">
            Preview structured results inline or download a clean printable PDF report.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 border border-sky-200">
          <FlaskConical className="h-3.5 w-3.5" />
          {reports.length} Reports on File
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {reports.map((report) => (
          <div key={report.id} className="clinical-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{report.testName}</h3>
                    <p className="text-xs text-slate-500">
                      {report.category} • {formatShortDate(report.date)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={report.status} dot />
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">{report.summary}</p>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500">
                <span className="rounded bg-slate-100 px-2 py-0.5">ID: {report.id}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5">
                  Ordered by {report.orderedBy}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5">
                  {report.results.length} parameters
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-3.5">
              <button
                type="button"
                onClick={() => setSelectedReport(report)}
                className="btn-secondary flex-1 py-1.5 text-xs"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview Report
              </button>
              <button
                type="button"
                onClick={() => handleDownload(report)}
                className="btn-primary flex-1 py-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Inline Preview Modal */}
      <Modal
        open={Boolean(selectedReport)}
        onClose={() => setSelectedReport(null)}
        title={selectedReport?.testName || 'Lab Report'}
        subtitle={
          selectedReport
            ? `${selectedReport.id} • ${selectedReport.category} • ${formatShortDate(selectedReport.date)}`
            : ''
        }
        size="lg"
      >
        {selectedReport && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
              <div>
                <p className="text-slate-500">Patient</p>
                <p className="font-semibold text-slate-900">
                  {patient.name} ({patient.mrn})
                </p>
              </div>
              <div>
                <p className="text-slate-500">Ordered By</p>
                <p className="font-semibold text-slate-900">{selectedReport.orderedBy}</p>
              </div>
              <div>
                <p className="text-slate-500">Status</p>
                <StatusBadge status={selectedReport.status} dot />
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Parameter</th>
                    <th className="px-4 py-2.5">Result</th>
                    <th className="px-4 py-2.5">Unit</th>
                    <th className="px-4 py-2.5">Reference</th>
                    <th className="px-4 py-2.5 text-right">Flag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {selectedReport.results.map((row) => (
                    <tr key={row.parameter}>
                      <td className="px-4 py-2.5 font-medium text-slate-800">{row.parameter}</td>
                      <td className="px-4 py-2.5 font-bold text-slate-900">{row.value}</td>
                      <td className="px-4 py-2.5 text-slate-500">{row.unit || '—'}</td>
                      <td className="px-4 py-2.5 text-slate-500">{row.referenceRange || '—'}</td>
                      <td className="px-4 py-2.5 text-right">
                        <StatusBadge status={row.flag} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
                Clinical Interpretation
              </p>
              <p className="mt-1 text-sm text-slate-700">{selectedReport.summary}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <div>
                <p>Tech: {selectedReport.labTechnician}</p>
                <p>Verified by: {selectedReport.verifiedBy}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownload(selectedReport)}
                className="btn-primary"
              >
                <Download className="h-4 w-4" />
                Download as PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
