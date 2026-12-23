import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from '@/firebase/client';
import { Interview } from '@/types/interview';

// ── Reports (finished interviews with feedback) ─────────────────────────────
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

// ── Interviews (the generated question sets) ────────────────────────────────
export const saveInterview = (uid: string, interview: Interview) =>
  setDoc(doc(db, 'users', uid, 'interviews', interview.id), {
    role: interview.role,
    experience: interview.experience ?? '',
    skills: interview.skills ?? '',
    questions: interview.questions,
    jobDescription: interview.jobDescription ?? '',
    questionType: interview.questionType ?? 'hybrid',
    createdAt: serverTimestamp(),
  });

export const getInterviews = async (uid: string): Promise<Interview[]> => {
  const snap = await getDocs(query(collection(db, 'users', uid, 'interviews'), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => {
    const data = d.data() as any;
    return {
      id: d.id,
      role: data.role,
      experience: data.experience ?? '',
      skills: data.skills ?? '',
      questions: data.questions ?? [],
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(),
      jobDescription: data.jobDescription ?? '',
      questionType: data.questionType ?? 'hybrid',
    } as Interview;
  });
};

export const deleteInterview = (uid: string, interviewId: string) =>
  deleteDoc(doc(db, 'users', uid, 'interviews', interviewId));