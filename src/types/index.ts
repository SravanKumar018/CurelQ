export type UserRole = 'patient' | 'doctor' | 'nurse' | 'admin';

export type TriageStatus = 'Emergency' | 'Urgent' | 'Lab Ready' | 'Routine' | 'Normal';

export type AppointmentStatus =
  | 'Scheduled'
  | 'Checked In'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled'
  | 'No Show';

export type VoiceLanguage =
  | 'en-IN'
  | 'te-IN'
  | 'hi-IN'
  | 'ta-IN'
  | 'ml-IN'
  | 'te-en'
  | 'hi-en'
  | 'kn-IN'
  | 'bn-IN'
  | 'mr-IN'
  | 'gu-IN'
  | 'pa-IN'
  | 'or-IN'
  | 'ur-IN';

export type CallStatus = 'Completed' | 'Failed' | 'No Answer' | 'In Progress' | 'Queued';

export type BedStatus = 'Occupied' | 'Available' | 'Cleaning' | 'Reserved';

export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded' | 'Partial';

export type LabStatus = 'Normal' | 'Lab Ready' | 'Urgent' | 'Critical' | 'Pending';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  title?: string;
  department?: string;
  phone: string;
  linkedEntityId?: string;
}

export interface ConditionItem {
  id: string;
  name: string;
  status: 'Active' | 'Resolved' | 'Monitoring';
  diagnosedDate: string;
  resolvedDate?: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  notes: string;
  diagnosedBy: string;
}

export interface VitalRecord {
  id: string;
  patientId: string;
  patientName: string;
  recordedAt: string;
  recordedBy: string;
  bloodPressure: string; // e.g., "120/80"
  systolic: number;
  diastolic: number;
  heartRate: number; // bpm
  temperature: number; // Fahrenheit
  spo2: number; // %
  respiratoryRate?: number;
  notes?: string;
}

export interface MedicationSchedule {
  morning: boolean;
  afternoon: boolean;
  night: boolean;
  timingNote: string; // e.g. "After meals"
}

export interface Prescription {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  schedule: MedicationSchedule;
  instructions: string;
  conditionTag?: string;
  prescribedDate: string;
  status: 'Active' | 'Completed' | 'Paused';
}

export interface LabResultRow {
  parameter: string;
  value: string;
  unit: string;
  referenceRange: string;
  flag: 'Normal' | 'High' | 'Low' | 'Critical';
}

export interface LabReport {
  id: string;
  patientId: string;
  patientName: string;
  orderedBy: string;
  testName: string;
  category: 'Radiology' | 'Hematology' | 'Microbiology' | 'Biochemistry' | 'ENT / Imaging';
  date: string;
  status: LabStatus;
  summary: string;
  results: LabResultRow[];
  labTechnician: string;
  verifiedBy: string;
}

export interface ClinicalRecord {
  id: string;
  patientId: string;
  date: string;
  type: 'Consultation' | 'Procedure' | 'Imaging' | 'Discharge' | 'Follow-up';
  doctorName: string;
  department: string;
  chiefComplaint: string;
  diagnosis: string;
  notes: string;
  attachments?: string[];
}

export interface Patient {
  id: string;
  mrn: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: string;
  phone: string;
  email: string;
  address: string;
  emergencyContact: string;
  insuranceProvider: string;
  preferredLanguage: VoiceLanguage;
  triageStatus: TriageStatus;
  assignedDoctorId: string;
  assignedDoctorName: string;
  assignedNurseId: string;
  assignedNurseName: string;
  ward?: string;
  roomNumber?: string;
  bedNumber?: string;
  admittedDate?: string;
  lastVisitDate: string;
  allergies: string[];
  conditions: ConditionItem[];
  records: ClinicalRecord[];
  healthScore: number; // 0-100
  statusNote: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  department: string;
  email: string;
  phone: string;
  experienceYears: number;
  status: 'Available' | 'In Surgery' | 'In Rounds' | 'Off Duty';
  room: string;
  patientsSeenToday: number;
  avgWaitTimeMin: number;
  completionRate: number; // %
  rating: number;
  avatarInitials: string;
}

export interface Nurse {
  id: string;
  name: string;
  ward: string;
  shift: 'Morning' | 'Afternoon' | 'Night';
  email: string;
  phone: string;
  status: 'On Duty' | 'On Break' | 'Off Duty';
  assignedBeds: number;
  completedTasksToday: number;
  totalTasksToday: number;
  avatarInitials: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  triageStatus: TriageStatus;
  status: AppointmentStatus;
  type: 'In-Person' | 'Follow-up' | 'Ward Round' | 'Emergency' | 'AI Scheduled';
  chiefComplaint: string;
  notes: string;
}

export interface Bed {
  id: string;
  ward: string;
  floor: number;
  roomNumber: string;
  bedNumber: string;
  type: 'ICU' | 'General' | 'Private' | 'Emergency';
  status: BedStatus;
  patientId?: string;
  patientName?: string;
  condition?: string;
  triageStatus?: TriageStatus;
  assignedNurseId?: string;
  assignedNurseName?: string;
  lastUpdated: string;
}

export interface NurseTask {
  id: string;
  title: string;
  category: 'Medication' | 'Vitals' | 'Rounds' | 'Documentation' | 'Hygiene';
  patientId?: string;
  patientName?: string;
  roomNumber?: string;
  assignedNurseId: string;
  dueTime: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
  completedAt?: string;
}

export interface ShiftHandover {
  id: string;
  type: 'Shift Handover' | 'Discharge' | 'Transfer';
  patientId: string;
  patientName: string;
  roomNumber: string;
  fromStaff: string;
  toStaff: string;
  ward: string;
  timestamp: string;
  conditionSummary: string;
  notes: string;
  status: 'Handed Over' | 'Discharged' | 'Pending Ack';
}

export interface PaymentRecord {
  id: string;
  invoiceNumber: string;
  patientId: string;
  patientName: string;
  description: string;
  department: string;
  amount: number;
  method: 'Card' | 'UPI' | 'Insurance' | 'Cash' | 'Net Banking';
  status: PaymentStatus;
  date: string;
  processedBy: string;
}

export interface AICallLog {
  id: string;
  callSid: string;
  patientId: string;
  patientName: string;
  phone: string;
  direction: 'Outbound' | 'Inbound';
  language: VoiceLanguage;
  purpose: 'Appointment Reminder' | 'Follow-up Check' | 'Lab Ready Alert' | 'Medication Adherence' | 'Rescheduling';
  status: CallStatus;
  durationSec: number;
  startedAt: string;
  endedAt?: string;
  failureReason?: string;
  transcript: string;
  audioUrl?: string;
  agentName: string;
  mockMode: boolean;
  sarvamPayload?: Record<string, unknown>;
}

export interface WebhookEventLog {
  id: string;
  callSid: string;
  provider: 'Twilio' | 'Sarvam AI';
  eventType: string;
  patientName: string;
  phone: string;
  status: CallStatus;
  failureReason?: string;
  receivedAt: string;
  httpStatus: number;
  payload: Record<string, unknown>;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  category: 'Call Audio' | 'AI Transcript' | 'User Action' | 'Financial' | 'Clinical';
  actor: string;
  role: UserRole | 'system';
  action: string;
  target: string;
  details: string;
  callSid?: string;
  transcriptSnippet?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'doctor' | 'nurse' | 'admin';
  senderInitials: string;
  channel: 'general' | 'ent-ward' | 'emergency-ops';
  content: string;
  timestamp: string;
  priority?: boolean;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestBooking?: boolean;
  suggestedDepartment?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'critical' | 'success';
  read: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}

export interface IntegrationConfig {
  supabaseConfigured: boolean;
  firebaseConfigured: boolean;
  sarvamConfigured: boolean;
  twilioConfigured: boolean;
  mode: 'Supabase Cloud' | 'Live Cloud' | 'Local Demo Fallback';
}
