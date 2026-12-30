import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { getSupabaseClient, isSupabaseConfigured, SUPABASE_TABLES } from './supabase';

const STORAGE_PREFIX = 'medpulse_crm_v1_';

/** Maps indexed convenience columns so Postgres indexes stay populated alongside data JSONB. */
function buildSupabaseRow<T extends { id: string }>(collectionName: string, item: T) {
  const rec = item as unknown as Record<string, unknown>;
  const base: Record<string, unknown> = {
    id: item.id,
    data: item,
  };

  switch (collectionName) {
    case 'patients':
      base.mrn = rec.mrn ?? null;
      base.name = rec.name ?? null;
      base.triage_status = rec.triageStatus ?? null;
      break;
    case 'doctors':
      base.name = rec.name ?? null;
      base.department = rec.department ?? null;
      base.status = rec.status ?? null;
      break;
    case 'nurses':
      base.name = rec.name ?? null;
      base.ward = rec.ward ?? null;
      base.status = rec.status ?? null;
      break;
    case 'appointments':
      base.patient_id = rec.patientId ?? null;
      base.doctor_id = rec.doctorId ?? null;
      base.date = rec.date ?? null;
      base.status = rec.status ?? null;
      break;
    case 'vitals':
      base.patient_id = rec.patientId ?? null;
      base.recorded_at = rec.recordedAt ?? null;
      break;
    case 'prescriptions':
    case 'labReports':
    case 'handovers':
    case 'payments':
      base.patient_id = rec.patientId ?? null;
      base.status = rec.status ?? null;
      break;
    case 'beds':
      base.ward = rec.ward ?? null;
      base.status = rec.status ?? null;
      break;
    case 'nurseTasks':
      base.patient_id = rec.patientId ?? null;
      base.completed = Boolean(rec.completed);
      break;
    case 'aiCalls':
      base.call_sid = rec.callSid ?? null;
      base.patient_id = rec.patientId ?? null;
      base.status = rec.status ?? null;
      break;
    case 'webhooks':
      base.call_sid = rec.callSid ?? null;
      base.status = rec.status ?? null;
      break;
    case 'auditLogs':
      base.category = rec.category ?? null;
      break;
    case 'chatMessages':
      base.channel = rec.channel ?? null;
      break;
    default:
      break;
  }

  return base;
}

/**
 * Clean service layer prioritizing:
 * 1) Supabase (PostgreSQL) when NEXT_PUBLIC_SUPABASE_URL & ANON_KEY are set
 * 2) Firebase Firestore when Firebase keys are set
 * 3) localStorage / mock data fallback so the app works immediately offline
 */
export async function loadCollection<T>(collectionName: string, fallback: T[]): Promise<T[]> {
  const supabase = getSupabaseClient();
  const tableName = SUPABASE_TABLES[collectionName];

  if (supabase && tableName) {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('data')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data && data.length > 0) {
        return data.map((row) => row.data as T);
      }
    } catch (err) {
      console.warn(`[Repository] Supabase read failed for ${tableName}, using fallback.`, err);
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, collectionName));
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as T);
      }
    } catch (err) {
      console.warn(`[Repository] Firestore read failed for ${collectionName}, using fallback.`, err);
    }
  }

  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_PREFIX + collectionName);
      if (raw) {
        return JSON.parse(raw) as T[];
      }
    } catch {
      // ignore corrupted storage
    }
  }

  return fallback;
}

export async function saveCollection<T>(collectionName: string, items: T[]): Promise<void> {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + collectionName, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }
}

export async function upsertDocument<T extends { id: string }>(
  collectionName: string,
  item: T
): Promise<void> {
  const supabase = getSupabaseClient();
  const tableName = SUPABASE_TABLES[collectionName];

  if (supabase && tableName) {
    try {
      const row = buildSupabaseRow(collectionName, item);
      const { error } = await supabase.from(tableName).upsert(row, { onConflict: 'id' });
      if (error) throw error;
    } catch (err) {
      console.warn(`[Repository] Supabase upsert failed for ${tableName}/${item.id}`, err);
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, collectionName, item.id), item, { merge: true });
    } catch (err) {
      console.warn(`[Repository] Firestore upsert failed for ${collectionName}/${item.id}`, err);
    }
  }
}

export async function deleteDocument(collectionName: string, id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const tableName = SUPABASE_TABLES[collectionName];

  if (supabase && tableName) {
    try {
      const { error } = await supabase.from(tableName).delete().eq('id', id);
      if (error) throw error;
    } catch (err) {
      console.warn(`[Repository] Supabase delete failed for ${tableName}/${id}`, err);
    }
  }

  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (err) {
      console.warn(`[Repository] Firestore delete failed for ${collectionName}/${id}`, err);
    }
  }
}

/**
 * Seeds an array of records into Supabase (batch upsert).
 * Safe to run multiple times because it uses ON CONFLICT (id) DO UPDATE.
 */
export async function syncCollectionToSupabase<T extends { id: string }>(
  collectionName: string,
  items: T[]
): Promise<{ synced: number; error?: string }> {
  const supabase = getSupabaseClient();
  const tableName = SUPABASE_TABLES[collectionName];
  if (!isSupabaseConfigured || !supabase || !tableName) {
    return { synced: 0, error: 'Supabase is not configured' };
  }
  if (!items.length) return { synced: 0 };

  const rows = items.map((item) => buildSupabaseRow(collectionName, item));
  const { error } = await supabase.from(tableName).upsert(rows, { onConflict: 'id' });
  if (error) {
    return { synced: 0, error: `${tableName}: ${error.message}` };
  }
  return { synced: rows.length };
}

export function clearLocalCache(): void {
  if (typeof window === 'undefined') return;
  const keysToDelete: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      keysToDelete.push(key);
    }
  }
  keysToDelete.forEach((k) => window.localStorage.removeItem(k));
}
