import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { CHANNEL_TOPICS } from '../data/oculareData';
import { auth, db } from './firebase';

export const OWNER_ADMIN_EMAIL = 'christiankawan192@gmail.com';

const MAX_NAME_LENGTH = 100;
const MIN_NAME_LENGTH = 2;
const MAX_PHONE_LENGTH = 20;
const MIN_PHONE_LENGTH = 10;
const PHONE_PATTERN = /^[0-9()+\-\s]{10,20}$/;
const MAX_INTEREST_LENGTH = 60;
const MAX_NOTES_LENGTH = 500;
const MAX_EMAIL_LENGTH = 128;
const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const ALLOWED_INTERESTS = new Set<string>(CHANNEL_TOPICS.map((topic) => topic.label));

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export type ConsultationStatus = 'novo' | 'em_atendimento' | 'concluido';

export interface ConsultationRequestItem {
  id: string;
  name: string;
  phone: string;
  interest: string;
  notes?: string;
  internalNote?: string;
  status: ConsultationStatus;
  source: 'formulario_site';
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface AdminMemberItem {
  email: string;
  addedBy: string;
  createdAt: Date | null;
}

export interface NewConsultationInput {
  name: string;
  phone: string;
  interest: string;
  notes?: string;
}

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export function isOwnerEmail(email: string | null | undefined): boolean {
  return typeof email === 'string' && email.trim().toLowerCase() === OWNER_ADMIN_EMAIL;
}

export async function saveConsultationRequest(input: NewConsultationInput): Promise<string> {
  const cleanName = input.name.trim().slice(0, MAX_NAME_LENGTH);
  const cleanPhone = input.phone.trim().slice(0, MAX_PHONE_LENGTH);
  const cleanInterest = (
    ALLOWED_INTERESTS.has(input.interest) ? input.interest : CHANNEL_TOPICS[0].label
  ).slice(0, MAX_INTEREST_LENGTH);
  const cleanNotes = (input.notes ?? '').trim().slice(0, MAX_NOTES_LENGTH);

  if (cleanName.length < MIN_NAME_LENGTH) {
    throw new Error('Nome inválido para registro.');
  }
  if (cleanPhone.length < MIN_PHONE_LENGTH || !PHONE_PATTERN.test(cleanPhone)) {
    throw new Error('Telefone inválido para registro.');
  }

  const payload: Record<string, unknown> = {
    name: cleanName,
    phone: cleanPhone,
    interest: cleanInterest,
    status: 'novo',
    source: 'formulario_site',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cleanNotes.length > 0) {
    payload.notes = cleanNotes;
  }

  const path = 'consultationRequests';
  try {
    const docRef = await addDoc(collection(db, path), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkUserAdminAccess(user: User): Promise<boolean> {
  const email = user.email?.trim().toLowerCase();
  if (!email || !user.emailVerified || !EMAIL_PATTERN.test(email) || email.length > MAX_EMAIL_LENGTH) {
    return false;
  }

  if (email === OWNER_ADMIN_EMAIL) {
    return true;
  }

  const path = `admins/${email}`;
  try {
    const snap = await getDoc(doc(db, 'admins', email));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeConsultationRequests(
  onData: (items: ConsultationRequestItem[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'consultationRequests';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ConsultationRequestItem[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          id: snap.id,
          name: typeof data.name === 'string' ? data.name : '',
          phone: typeof data.phone === 'string' ? data.phone : '',
          interest: typeof data.interest === 'string' ? data.interest : '',
          notes: typeof data.notes === 'string' ? data.notes : undefined,
          internalNote: typeof data.internalNote === 'string' ? data.internalNote : undefined,
          status:
            data.status === 'em_atendimento' || data.status === 'concluido'
              ? data.status
              : 'novo',
          source: 'formulario_site',
          createdAt: toDateOrNull(data.createdAt),
          updatedAt: toDateOrNull(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateConsultationStatus(
  requestId: string,
  status: ConsultationStatus
): Promise<void> {
  const path = `consultationRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'consultationRequests', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateConsultationInternalNote(
  requestId: string,
  internalNote: string
): Promise<void> {
  const cleanNote = internalNote.trim().slice(0, MAX_NOTES_LENGTH);
  const path = `consultationRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'consultationRequests', requestId), {
      internalNote: cleanNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteConsultationRequest(requestId: string): Promise<void> {
  const path = `consultationRequests/${requestId}`;
  try {
    await deleteDoc(doc(db, 'consultationRequests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAdminMembers(
  onData: (items: AdminMemberItem[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'admins';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(25));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: AdminMemberItem[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          email: typeof data.email === 'string' ? data.email : snap.id,
          addedBy: typeof data.addedBy === 'string' ? data.addedBy : '',
          createdAt: toDateOrNull(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function addAdminMember(rawEmail: string, currentAdminEmail: string): Promise<void> {
  const email = rawEmail.trim().toLowerCase();
  const addedBy = currentAdminEmail.trim().toLowerCase();

  if (email.length < 5 || email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    throw new Error('Informe um e-mail Google válido.');
  }
  if (email === OWNER_ADMIN_EMAIL) {
    throw new Error('O e-mail principal da loja já possui acesso permanente.');
  }

  const path = `admins/${email}`;
  try {
    await setDoc(doc(db, 'admins', email), {
      email,
      addedBy,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminMember(email: string): Promise<void> {
  const cleanEmail = email.trim().toLowerCase();
  if (cleanEmail === OWNER_ADMIN_EMAIL) {
    throw new Error('Não é possível remover o e-mail principal da loja.');
  }
  const path = `admins/${cleanEmail}`;
  try {
    await deleteDoc(doc(db, 'admins', cleanEmail));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
