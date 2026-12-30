import type { Metadata } from 'next';
import './globals.css';
import { HospitalProvider } from '@/context/HospitalContext';

export const metadata: Metadata = {
  title: 'MedPulse CRM — Hospital Management & Multilingual AI Voice',
  description:
    'Production-ready Medical CRM & Hospital Management System with Patient, Doctor, Nurse & Admin portals powered by Sarvam AI and Twilio.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans bg-slate-50 text-slate-900">
        <HospitalProvider>{children}</HospitalProvider>
      </body>
    </html>
  );
}
