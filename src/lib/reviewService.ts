import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './consultationService';

export type ReviewUnitId = 'cocais-shopping' | 'parque-alvorada';
export type ReviewStatus = 'pendente' | 'aprovado';

export const REVIEW_UNITS: { id: ReviewUnitId; label: string }[] = [
  { id: 'cocais-shopping', label: 'Cocais Shopping' },
  { id: 'parque-alvorada', label: 'Parque Alvorada' },
];

export const INITIAL_RATING_AVERAGE = 5.0;
const MIN_AUTHOR_LENGTH = 2;
const MAX_AUTHOR_LENGTH = 60;
const MIN_COMMENT_LENGTH = 10;
const MAX_COMMENT_LENGTH = 320;

export interface CustomerReviewItem {
  id: string;
  author: string;
  unitId: ReviewUnitId;
  rating: number;
  comment: string;
  status: ReviewStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface NewReviewInput {
  author: string;
  unitId: ReviewUnitId;
  rating: number;
  comment: string;
}

export interface RatingDistributionRow {
  stars: 1 | 2 | 3 | 4 | 5;
  count: number;
  percentage: number;
}

export interface ReviewStats {
  average: number;
  total: number;
  isInitialDefault: boolean;
  distribution: RatingDistributionRow[];
}

function toDateOrNull(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

function parseReviewDoc(id: string, data: Record<string, unknown>): CustomerReviewItem {
  const rawRating = typeof data.rating === 'number' ? Math.round(data.rating) : 5;
  const rating = Math.min(5, Math.max(1, rawRating));
  const unitId: ReviewUnitId =
    data.unitId === 'parque-alvorada' ? 'parque-alvorada' : 'cocais-shopping';
  const status: ReviewStatus = data.status === 'aprovado' ? 'aprovado' : 'pendente';

  return {
    id,
    author: typeof data.author === 'string' ? data.author : 'Cliente Oculare',
    unitId,
    rating,
    comment: typeof data.comment === 'string' ? data.comment : '',
    status,
    createdAt: toDateOrNull(data.createdAt),
    updatedAt: toDateOrNull(data.updatedAt),
  };
}

export function getUnitLabel(unitId: ReviewUnitId): string {
  return REVIEW_UNITS.find((u) => u.id === unitId)?.label ?? 'Cocais Shopping';
}

export function computeReviewStats(reviews: CustomerReviewItem[]): ReviewStats {
  const total = reviews.length;
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  if (total === 0) {
    return {
      average: INITIAL_RATING_AVERAGE,
      total: 0,
      isInitialDefault: true,
      distribution: ([5, 4, 3, 2, 1] as const).map((stars) => ({
        stars,
        count: 0,
        percentage: 0,
      })),
    };
  }

  let sum = 0;
  for (const review of reviews) {
    const bucket = Math.min(5, Math.max(1, Math.round(review.rating))) as 1 | 2 | 3 | 4 | 5;
    counts[bucket] += 1;
    sum += bucket;
  }

  return {
    average: sum / total,
    total,
    isInitialDefault: false,
    distribution: ([5, 4, 3, 2, 1] as const).map((stars) => ({
      stars,
      count: counts[stars],
      percentage: Math.round((counts[stars] / total) * 100),
    })),
  };
}

export async function submitCustomerReview(input: NewReviewInput): Promise<string> {
  const cleanAuthor = input.author.trim().slice(0, MAX_AUTHOR_LENGTH);
  const cleanComment = input.comment.trim().slice(0, MAX_COMMENT_LENGTH);
  const cleanRating = Math.round(input.rating);
  const cleanUnit: ReviewUnitId =
    input.unitId === 'parque-alvorada' ? 'parque-alvorada' : 'cocais-shopping';

  if (cleanAuthor.length < MIN_AUTHOR_LENGTH) {
    throw new Error('Informe seu nome com pelo menos 2 caracteres.');
  }
  if (!Number.isInteger(cleanRating) || cleanRating < 1 || cleanRating > 5) {
    throw new Error('Selecione uma nota de 1 a 5 estrelas.');
  }
  if (cleanComment.length < MIN_COMMENT_LENGTH) {
    throw new Error('Escreva um comentário com pelo menos 10 caracteres.');
  }

  const path = 'customerReviews';
  try {
    const docRef = await addDoc(collection(db, path), {
      author: cleanAuthor,
      unitId: cleanUnit,
      rating: cleanRating,
      comment: cleanComment,
      status: 'pendente',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeApprovedReviews(
  onData: (items: CustomerReviewItem[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'customerReviews';
  // Filter without orderBy so Firestore needs no composite index; sort descending client-side.
  const q = query(collection(db, path), where('status', '==', 'aprovado'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((snap) => parseReviewDoc(snap.id, snap.data()))
        .sort((a, b) => {
          const timeA = a.createdAt ? a.createdAt.getTime() : 0;
          const timeB = b.createdAt ? b.createdAt.getTime() : 0;
          return timeB - timeA;
        });
      onData(items);
    },
    (error) => {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  );
}

export function subscribeAllReviews(
  onData: (items: CustomerReviewItem[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'customerReviews';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((snap) => parseReviewDoc(snap.id, snap.data()));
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

export async function updateReviewStatus(
  reviewId: string,
  status: ReviewStatus
): Promise<void> {
  const path = `customerReviews/${reviewId}`;
  try {
    await updateDoc(doc(db, 'customerReviews', reviewId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCustomerReview(reviewId: string): Promise<void> {
  const path = `customerReviews/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'customerReviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
