import { addDoc, collection, getDocs, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase/client';

export const saveReport = (uid: string, payload: Record<string, unknown>) =>
  addDoc(collection(db, 'users', uid, 'reports'), {
    ...JSON.parse(JSON.stringify(payload)), // Firestore rejects undefined values (e.g. a missing gazeReport)
    createdAt: serverTimestamp(),
  });

export const getReports = async (uid: string, interviewId?: string) => {
  const snap = await getDocs(query(collection(db, 'users', uid, 'reports'), orderBy('createdAt', 'desc')));
  const all = snap.docs.map(d => ({ id: d.id, ...(d.data() as any) }));
  return interviewId ? all.filter(r => r.interviewId === interviewId) : all;
};