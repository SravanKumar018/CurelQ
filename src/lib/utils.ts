import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { VoiceLanguage } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${rand}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDuration(seconds: number): string {
  if (!seconds || seconds <= 0) return '0s';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

export function getTodayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export const LANGUAGE_LABELS: Record<VoiceLanguage, { name: string; native: string; short: string }> = {
  'en-IN': { name: 'English (India)', native: 'English', short: 'EN' },
  'te-IN': { name: 'Telugu', native: 'తెలుగు', short: 'TE' },
  'hi-IN': { name: 'Hindi', native: 'हिन्दी', short: 'HI' },
  'ta-IN': { name: 'Tamil', native: 'தமிழ்', short: 'TA' },
  'ml-IN': { name: 'Malayalam', native: 'മലയാളം', short: 'ML' },
  'te-en': { name: 'Telugu-English (Mixed)', native: 'Tenglish', short: 'TE-EN' },
  'hi-en': { name: 'Hindi-English (Mixed)', native: 'Hinglish', short: 'HI-EN' },
  'kn-IN': { name: 'Kannada', native: 'ಕನ್ನಡ', short: 'KN' },
  'bn-IN': { name: 'Bengali', native: 'বাংলা', short: 'BN' },
  'mr-IN': { name: 'Marathi', native: 'मराठी', short: 'MR' },
  'gu-IN': { name: 'Gujarati', native: 'ગુજરાતી', short: 'GU' },
  'pa-IN': { name: 'Punjabi', native: 'ਪੰਜਾਬੀ', short: 'PA' },
  'or-IN': { name: 'Odia', native: 'ଓଡ଼ିଆ', short: 'OR' },
  'ur-IN': { name: 'Urdu', native: 'اردو', short: 'UR' },
};

export function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((key) => {
          const val = row[key] ?? '';
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
