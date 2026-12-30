import { jsPDF } from 'jspdf';
import type { LabReport, Patient } from '@/types';
import { formatShortDate } from './utils';

export function downloadLabReportPDF(report: LabReport, patient?: Patient) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  let y = 46;

  // Brand header bar
  doc.setFillColor(13, 148, 136); // teal-600
  doc.rect(0, 0, pageWidth, 84, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('MedPulse Hospital & Diagnostics', margin, 36);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Accredited Clinical Laboratory Report  |  24x7 Care Center', margin, 54);
  doc.text(`Report ID: ${report.id}`, pageWidth - margin, 36, { align: 'right' });
  doc.text(`Date: ${formatShortDate(report.date)}`, pageWidth - margin, 54, { align: 'right' });

  y = 112;

  // Patient info box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 76, 6, 6, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('PATIENT INFORMATION', margin + 14, y + 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  doc.text(`Name: ${report.patientName}`, margin + 14, y + 40);
  doc.text(`MRN: ${patient?.mrn || report.patientId}`, margin + 14, y + 58);

  doc.text(
    `Age / Gender: ${patient ? `${patient.age} yrs / ${patient.gender}` : 'On File'}`,
    margin + 220,
    y + 40
  );
  doc.text(`Blood Group: ${patient?.bloodGroup || 'N/A'}`, margin + 220, y + 58);

  doc.text(`Ordered By: ${report.orderedBy}`, pageWidth - margin - 14, y + 40, { align: 'right' });
  doc.text(`Status: ${report.status.toUpperCase()}`, pageWidth - margin - 14, y + 58, {
    align: 'right',
  });

  y += 104;

  // Test title
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(report.testName, margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Department / Category: ${report.category}`, margin, y);
  y += 24;

  // Results table header
  const colX = {
    param: margin + 10,
    val: margin + 210,
    unit: margin + 295,
    ref: margin + 355,
    flag: pageWidth - margin - 12,
  };

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, pageWidth - margin * 2, 26, 'F');
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('PARAMETER', colX.param, y + 17);
  doc.text('RESULT', colX.val, y + 17);
  doc.text('UNIT', colX.unit, y + 17);
  doc.text('REFERENCE RANGE', colX.ref, y + 17);
  doc.text('FLAG', colX.flag, y + 17, { align: 'right' });
  y += 26;

  // Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  report.results.forEach((row, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, pageWidth - margin * 2, 26, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 26, pageWidth - margin, y + 26);

    doc.setTextColor(15, 23, 42);
    doc.text(row.parameter, colX.param, y + 17);

    doc.setFont('helvetica', 'bold');
    doc.text(row.value, colX.val, y + 17);
    doc.setFont('helvetica', 'normal');

    doc.setTextColor(71, 85, 105);
    doc.text(row.unit || '—', colX.unit, y + 17);
    doc.text(row.referenceRange || '—', colX.ref, y + 17);

    if (row.flag === 'Critical' || row.flag === 'High') {
      doc.setTextColor(185, 28, 28);
    } else if (row.flag === 'Low') {
      doc.setTextColor(180, 83, 9);
    } else {
      doc.setTextColor(5, 150, 105);
    }
    doc.setFont('helvetica', 'bold');
    doc.text(row.flag, colX.flag, y + 17, { align: 'right' });
    doc.setFont('helvetica', 'normal');

    y += 26;
  });

  y += 26;

  // Summary card
  doc.setFillColor(240, 253, 250);
  doc.setDrawColor(153, 246, 228);
  const summaryLines = doc.splitTextToSize(report.summary, pageWidth - margin * 2 - 28);
  const boxHeight = Math.max(58, 36 + summaryLines.length * 14);
  doc.roundedRect(margin, y, pageWidth - margin * 2, boxHeight, 6, 6, 'FD');

  doc.setTextColor(15, 118, 110);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('CLINICAL INTERPRETATION & SUMMARY', margin + 14, y + 20);

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(summaryLines, margin + 14, y + 38);

  y += boxHeight + 34;

  // Verification signatures
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y + 24, margin + 180, y + 24);
  doc.line(pageWidth - margin - 180, y + 24, pageWidth - margin, y + 24);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(report.labTechnician, margin, y + 18);
  doc.text(report.verifiedBy, pageWidth - margin - 180, y + 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Performed By (Lab Technician)', margin, y + 38);
  doc.text('Verified & Signed By (Pathologist / MD)', pageWidth - margin - 180, y + 38);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(
    'This document was digitally generated by MedPulse Hospital CRM. For clinical correlation with attending physician only.',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 28,
    { align: 'center' }
  );

  const safeName = report.testName.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
  doc.save(`MedPulse_${report.id}_${safeName}.pdf`);
}
