import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/firebase/admin';

/** Returns the signed-in user's uid, or null if there is no valid session. */
export async function getUidFromSession(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get('session')?.value;
    if (!session) return null;
    const decoded = await adminAuth.verifySessionCookie(session, true);
    return decoded.uid;
  } catch {
    return null;
  }
}

export type QuotaKind = 'interviews' | 'feedback' | 'voice' | 'resume';

/** Counts one use for today (UTC). Returns false if the daily limit is reached. */
export async function consumeQuota(uid: string, kind: QuotaKind, limit: number): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  const ref = adminDb.collection('usage').doc(`${uid}_${day}`);
  return adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const used = (snap.data()?.[kind] as number | undefined) ?? 0;
    if (used >= limit) return false;
    tx.set(ref, { uid, day, [kind]: used + 1 }, { merge: true });
    return true;
  });
}

// Relaxed limits while developing, so testing doesn't lock you out.
const LIMIT_MULTIPLIER = process.env.NODE_ENV === 'production' ? 1 : 10;

export const DAILY_LIMITS: Record<QuotaKind, number> = {
  interviews: 10 * LIMIT_MULTIPLIER,
  feedback: 10 * LIMIT_MULTIPLIER,
  voice: 3 * LIMIT_MULTIPLIER,
  resume: 5 * LIMIT_MULTIPLIER,
};