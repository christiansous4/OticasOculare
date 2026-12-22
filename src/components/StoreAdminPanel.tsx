import { FormEvent, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Loader2,
  LogOut,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { WhatsAppIcon } from './SocialIcons';
import { auth, googleProvider } from '../lib/firebase';
import {
  addAdminMember,
  AdminMemberItem,
  checkUserAdminAccess,
  ConsultationRequestItem,
  ConsultationStatus,
  deleteConsultationRequest,
  isOwnerEmail,
  OWNER_ADMIN_EMAIL,
  removeAdminMember,
  subscribeAdminMembers,
  subscribeConsultationRequests,
  updateConsultationInternalNote,
  updateConsultationStatus,
} from '../lib/consultationService';
import {
  computeReviewStats,
  CustomerReviewItem,
  deleteCustomerReview,
  getUnitLabel,
  ReviewStatus,
  subscribeAllReviews,
  updateReviewStatus,
} from '../lib/reviewService';

interface StoreAdminPanelProps {
  onBackToSite: () => void;
}

const STATUS_OPTIONS: { value: ConsultationStatus; label: string }[] = [
  { value: 'novo', label: 'Novo' },
  { value: 'em_atendimento', label: 'Em atendimento' },
  { value: 'concluido', label: 'Concluído' },
];

const STATUS_BORDER: Record<ConsultationStatus, string> = {
  novo: 'text-[#1A332C] border-[#1A332C]/35 bg-[#F2F6F4]',
  em_atendimento: 'text-[#7C4A03] border-[#D97706]/35 bg-[#FEF8EE]',
  concluido: 'text-[#4B4B47] border-[#DCDAD2] bg-[#F8F8F6]',
};

function formatDateTimePtBr(date: Date | null): string {
  if (!date) return 'Agora mesmo';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function buildCustomerOutreachUrl(item: ConsultationRequestItem): string {
  let digits = item.phone.replace(/\D/g, '');
  if (digits.length > 0 && digits.length <= 11 && !digits.startsWith('55')) {
    digits = `55${digits}`;
  }
  const firstName = item.name.trim().split(/\s+/)[0] || item.name.trim();
  const text = `Olá, ${firstName}! Aqui é da equipe das Óticas Oculare. Notamos que você tentou entrar em contato conosco recentemente pelo nosso site e gostaríamos de saber se ainda podemos ajudar você. Ficamos à disposição!`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function normalizeCustomerKey(item: ConsultationRequestItem): string {
  let digits = item.phone.replace(/\D/g, '');
  if (digits.length > 11 && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  if (digits.length >= 8) {
    return `tel:${digits}`;
  }
  return `nome:${item.name.trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

interface CustomerHistoryMeta {
  totalSubmissions: number;
  contactOrder: number;
  isRecurring: boolean;
}

function RequestCard({
  item,
  customerMeta,
  onStatusChange,
  onSaveNote,
  onDelete,
}: {
  item: ConsultationRequestItem;
  customerMeta: CustomerHistoryMeta;
  onStatusChange: (id: string, status: ConsultationStatus) => Promise<void>;
  onSaveNote: (id: string, note: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [noteDraft, setNoteDraft] = useState(item.internalNote ?? '');
  const [savingStatus, setSavingStatus] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setNoteDraft(item.internalNote ?? '');
  }, [item.internalNote]);

  const savedNote = (item.internalNote ?? '').trim();
  const currentDraft = noteDraft.trim();
  const hasNoteChanges = currentDraft !== savedNote;

  const handleNoteSave = async () => {
    if (!hasNoteChanges || savingNote) return;
    setSavingNote(true);
    try {
      await onSaveNote(item.id, currentDraft);
      setNoteSavedFeedback(true);
      window.setTimeout(() => setNoteSavedFeedback(false), 1800);
    } finally {
      setSavingNote(false);
    }
  };

  const outreachUrl = buildCustomerOutreachUrl(item);

  return (
    <article className="bg-white border border-[#E2E0D9] rounded-sm p-4 sm:p-5 lg:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-serif text-2xl font-medium text-[#141413] break-words">
              {item.name}
            </h3>
            <span
              className={`inline-block px-2 py-0.5 text-[11px] font-medium border rounded-sm ${STATUS_BORDER[item.status]}`}
            >
              {STATUS_OPTIONS.find((opt) => opt.value === item.status)?.label}
            </span>
            {customerMeta.isRecurring && (
              <span className="inline-block px-2 py-0.5 text-[11px] font-medium border border-[#1A332C]/30 bg-[#EEF4F1] text-[#1A332C] rounded-sm tabular-nums">
                Cliente recorrente · {customerMeta.contactOrder}º contato
              </span>
            )}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#5C5B57] tabular-nums">
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="font-medium text-[#141413]">{item.phone}</span>
              <a
                href={outreachUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Abrir contato direto no WhatsApp via wa.me"
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-[#1A332C] bg-[#F2F6F4] hover:bg-[#E4ECE8] border border-[#1A332C]/25 rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
              >
                <WhatsAppIcon className="w-3 h-3 shrink-0" />
                <span>wa.me</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden="true" />
              </a>
            </span>
            <span aria-hidden="true">·</span>
            <span>{item.interest}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateTimePtBr(item.createdAt)}</span>
          </div>
        </div>

        <a
          href={outreachUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto min-h-[42px] px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
        >
          <WhatsAppIcon onDark className="w-4 h-4 shrink-0" />
          <span>Chamar no WhatsApp</span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
      </div>

      {item.notes && (
        <div className="p-3.5 bg-[#F8F8F6] border border-[#EAE8E2] rounded-sm text-sm text-[#363532] leading-relaxed">
          <span className="block text-[11px] font-medium text-[#5C5B57] mb-1">
            Observação do cliente
          </span>
          {item.notes}
        </div>
      )}

      <div className="pt-3 border-t border-[#F0EEE8] grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
        <div className="lg:col-span-4">
          <label
            htmlFor={`status-${item.id}`}
            className="block text-[11px] font-medium text-[#5C5B57] mb-1.5"
          >
            Situação do atendimento
          </label>
          <select
            id={`status-${item.id}`}
            value={item.status}
            disabled={savingStatus}
            onChange={async (e) => {
              const nextStatus = e.target.value as ConsultationStatus;
              setSavingStatus(true);
              try {
                await onStatusChange(item.id, nextStatus);
              } finally {
                setSavingStatus(false);
              }
            }}
            className="w-full min-h-[40px] px-3 py-2 text-base sm:text-xs font-medium bg-[#F8F8F6] border border-[#DCDAD2] rounded-sm text-[#141413] focus:outline-none focus:border-[#1A332C]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-6">
          <label
            htmlFor={`note-${item.id}`}
            className="block text-[11px] font-medium text-[#5C5B57] mb-1.5"
          >
            Anotação interna da equipe
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`note-${item.id}`}
              type="text"
              maxLength={500}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onBlur={() => {
                void handleNoteSave();
              }}
              placeholder="Ex.: Orçamento enviado, aguardando retorno"
              className="w-full min-h-[40px] px-3 py-2 text-base sm:text-xs bg-[#F8F8F6] border border-[#DCDAD2] rounded-sm text-[#141413] placeholder:text-[#8E8C84] focus:outline-none focus:border-[#1A332C]"
            />
            {hasNoteChanges && (
              <button
                type="button"
                disabled={savingNote}
                onClick={() => {
                  void handleNoteSave();
                }}
                className="min-h-[40px] px-3 text-xs font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm shrink-0 transition-colors"
              >
                {savingNote ? 'Salvando...' : 'Salvar'}
              </button>
            )}
            {noteSavedFeedback && !hasNoteChanges && (
              <span className="inline-flex items-center gap-1 text-xs text-[#1A332C] shrink-0">
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                Salvo
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 flex lg:justify-end">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    await onDelete(item.id);
                  } finally {
                    setDeleting(false);
                  }
                }}
                className="min-h-[40px] px-3 text-xs font-medium text-white bg-[#991B1B] hover:bg-[#7F1D1D] rounded-sm transition-colors"
              >
                {deleting ? 'Excluindo...' : 'Confirmar'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[40px] px-3 text-xs font-medium text-[#5C5B57] border border-[#DCDAD2] rounded-sm hover:text-[#141413]"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-medium text-[#6E6D68] hover:text-[#991B1B] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Excluir</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function ReviewModerationCard({
  item,
  onStatusChange,
  onDelete,
}: {
  item: CustomerReviewItem;
  onStatusChange: (id: string, status: ReviewStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [updating, setUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isApproved = item.status === 'aprovado';

  return (
    <article className="bg-white border border-[#E2E0D9] rounded-sm p-4 sm:p-5 lg:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h3 className="font-serif text-2xl font-medium text-[#141413] break-words">
              {item.author}
            </h3>
            <span
              className={`inline-block px-2 py-0.5 text-[11px] font-medium border rounded-sm ${
                isApproved
                  ? 'text-[#1A332C] border-[#1A332C]/35 bg-[#F2F6F4]'
                  : 'text-[#7C4A03] border-[#D97706]/35 bg-[#FEF8EE]'
              }`}
            >
              {isApproved ? 'Publicada' : 'Pendente'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C5B57] tabular-nums">
            <span className="inline-flex items-center gap-0.5" aria-label={`Nota ${item.rating} de 5`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= item.rating
                      ? 'text-[#1A332C] fill-[#1A332C]'
                      : 'text-[#DCDAD2] fill-transparent'
                  }`}
                  aria-hidden="true"
                />
              ))}
              <span className="ml-1 font-medium text-[#141413]">{item.rating}.0</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{getUnitLabel(item.unitId)}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateTimePtBr(item.createdAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={updating}
            onClick={async () => {
              setUpdating(true);
              try {
                await onStatusChange(item.id, isApproved ? 'pendente' : 'aprovado');
              } finally {
                setUpdating(false);
              }
            }}
            className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-sm transition-colors ${
              isApproved
                ? 'text-[#141413] border border-[#DCDAD2] hover:border-[#141413]'
                : 'text-white bg-[#1A332C] hover:bg-[#132620]'
            }`}
          >
            {updating ? 'Salvando...' : isApproved ? 'Ocultar do site' : 'Aprovar e publicar'}
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={async () => {
                  setDeleting(true);
                  try {
                    await onDelete(item.id);
                  } finally {
                    setDeleting(false);
                  }
                }}
                className="min-h-[40px] px-3 text-xs font-medium text-white bg-[#991B1B] hover:bg-[#7F1D1D] rounded-sm transition-colors"
              >
                {deleting ? 'Excluindo...' : 'Confirmar'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[40px] px-3 text-xs font-medium text-[#5C5B57] border border-[#DCDAD2] rounded-sm hover:text-[#141413]"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 text-xs font-medium text-[#6E6D68] hover:text-[#991B1B] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Excluir</span>
            </button>
          )}
        </div>
      </div>

      <div className="p-3.5 bg-[#F8F8F6] border border-[#EAE8E2] rounded-sm text-sm text-[#363532] leading-relaxed break-words">
        “{item.comment}”
      </div>
    </article>
  );
}

export function StoreAdminPanel({ onBackToSite }: StoreAdminPanelProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [panelSection, setPanelSection] = useState<'atendimentos' | 'avaliacoes'>('atendimentos');

  const [requests, setRequests] = useState<ConsultationRequestItem[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [reviews, setReviews] = useState<CustomerReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'todas' | ReviewStatus>('todas');
  const [panelError, setPanelError] = useState<Error | null>(null);

  const [customerFilter, setCustomerFilter] = useState<'todos' | 'novos' | 'recorrentes'>('todos');
  const [searchTerm, setSearchTerm] = useState('');

  const [teamMembers, setTeamMembers] = useState<AdminMemberItem[]>([]);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [teamFeedback, setTeamFeedback] = useState<string | null>(null);
  const [addingMember, setAddingMember] = useState(false);

  if (panelError) {
    throw panelError;
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      setAuthError(null);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    if (!authReady || !user) {
      setIsAdmin(false);
      setCheckingAdmin(false);
      return;
    }

    setCheckingAdmin(true);
    checkUserAdminAccess(user)
      .then((allowed) => {
        if (!active) return;
        setIsAdmin(allowed);
      })
      .catch((error) => {
        if (!active) return;
        setIsAdmin(false);
        setPanelError(error instanceof Error ? error : new Error(String(error)));
      })
      .finally(() => {
        if (active) setCheckingAdmin(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setRequests([]);
      return;
    }

    setLoadingRequests(true);
    const unsubscribe = subscribeConsultationRequests(
      (items) => {
        setRequests(items);
        setLoadingRequests(false);
      },
      (error) => {
        setLoadingRequests(false);
        setPanelError(error);
      }
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setReviews([]);
      return;
    }

    setLoadingReviews(true);
    const unsubscribe = subscribeAllReviews(
      (items) => {
        setReviews(items);
        setLoadingReviews(false);
      },
      () => {
        setLoadingReviews(false);
      }
    );

    return unsubscribe;
  }, [authReady, user, isAdmin]);

  const ownerMode = isOwnerEmail(user?.email);

  useEffect(() => {
    if (!authReady || !user || !isAdmin || !ownerMode) {
      setTeamMembers([]);
      return;
    }

    const unsubscribe = subscribeAdminMembers(
      (items) => setTeamMembers(items),
      (error) => setPanelError(error)
    );

    return unsubscribe;
  }, [authReady, user, isAdmin, ownerMode]);

  const customerMetaById = useMemo(() => {
    const groups = new Map<string, ConsultationRequestItem[]>();
    for (const item of requests) {
      const key = normalizeCustomerKey(item);
      const list = groups.get(key);
      if (list) {
        list.push(item);
      } else {
        groups.set(key, [item]);
      }
    }

    const metaMap = new Map<string, CustomerHistoryMeta>();
    for (const list of groups.values()) {
      const sorted = [...list].sort((a, b) => {
        const timeA = a.createdAt ? a.createdAt.getTime() : 0;
        const timeB = b.createdAt ? b.createdAt.getTime() : 0;
        return timeA - timeB;
      });
      const totalSubmissions = sorted.length;
      sorted.forEach((item, index) => {
        metaMap.set(item.id, {
          totalSubmissions,
          contactOrder: index + 1,
          isRecurring: totalSubmissions > 1,
        });
      });
    }

    return metaMap;
  }, [requests]);

  const counts = useMemo(() => {
    let novos = 0;
    let recorrentes = 0;
    for (const item of requests) {
      const meta = customerMetaById.get(item.id);
      if (meta?.isRecurring) {
        recorrentes += 1;
      } else {
        novos += 1;
      }
    }
    return { todos: requests.length, novos, recorrentes };
  }, [requests, customerMetaById]);

  const filteredRequests = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((item) => {
      const meta = customerMetaById.get(item.id);
      const isRecurring = meta?.isRecurring ?? false;
      if (customerFilter === 'novos' && isRecurring) return false;
      if (customerFilter === 'recorrentes' && !isRecurring) return false;
      if (!term) return true;
      return (
        item.name.toLowerCase().includes(term) ||
        item.phone.toLowerCase().includes(term) ||
        item.interest.toLowerCase().includes(term)
      );
    });
  }, [requests, customerFilter, customerMetaById, searchTerm]);

  const approvedReviews = useMemo(
    () => reviews.filter((item) => item.status === 'aprovado'),
    [reviews]
  );

  const reviewStats = useMemo(() => computeReviewStats(approvedReviews), [approvedReviews]);

  const reviewCounts = useMemo(() => {
    const aprovadas = approvedReviews.length;
    const pendentes = reviews.length - aprovadas;
    return { todas: reviews.length, pendentes, aprovadas };
  }, [reviews.length, approvedReviews.length]);

  const filteredReviews = useMemo(() => {
    if (reviewFilter === 'todas') return reviews;
    return reviews.filter((item) => item.status === reviewFilter);
  }, [reviews, reviewFilter]);

  const formatAuthError = (error: unknown): string | null => {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code ?? '')
        : '';
    const message = error instanceof Error ? error.message : String(error);

    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      message.includes('popup-closed-by-user')
    ) {
      return null;
    }

    if (code === 'auth/unauthorized-domain' || message.includes('unauthorized-domain')) {
      const host = window.location.hostname;
      return `Domínio não autorizado no Firebase (${host}). Adicione "${host}" em Firebase Console → Authentication → Settings → Authorized domains.`;
    }

    if (code === 'auth/popup-blocked' || message.includes('popup-blocked')) {
      return 'O navegador ou uma extensão bloqueou a janela de login do Google. Libere os pop-ups (ou pause bloqueadores neste site) e tente novamente.';
    }

    if (code === 'auth/operation-not-allowed' || message.includes('operation-not-allowed')) {
      return 'O login com Google não está ativado no Firebase Console (Authentication → Sign-in method → Google).';
    }

    if (code === 'auth/network-request-failed' || message.includes('network-request-failed')) {
      return 'Falha de conexão ao tentar entrar com o Google. Verifique sua internet e tente novamente.';
    }

    console.error('Erro no login com Google:', error);
    return code
      ? `Não foi possível concluir o login com o Google (${code}). Tente novamente.`
      : 'Não foi possível concluir o login com o Google. Tente novamente.';
  };

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const formatted = formatAuthError(error);
      if (formatted) setAuthError(formatted);
    } finally {
      setSigningIn(false);
    }
  };

  const handleAddMember = async (event: FormEvent) => {
    event.preventDefault();
    if (!user?.email) return;
    setTeamFeedback(null);
    setAddingMember(true);
    try {
      await addAdminMember(newMemberEmail, user.email);
      setNewMemberEmail('');
      setTeamFeedback('E-mail autorizado com sucesso.');
    } catch (error) {
      setTeamFeedback(
        error instanceof Error ? error.message : 'Não foi possível adicionar este e-mail.'
      );
    } finally {
      setAddingMember(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col bg-[#F8F8F6] text-[#141413]">
      <header className="sticky top-0 z-40 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E5E4DE]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs sm:text-sm font-medium text-[#4B4B47] hover:text-[#141413] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Voltar ao site</span>
            </button>
            <span className="hidden sm:inline-block h-4 w-px bg-[#DCDAD2]" aria-hidden="true" />
            <span className="hidden sm:inline text-xs font-medium text-[#1A332C] truncate">
              Painel restrito · Oculare
            </span>
          </div>

          {user && (
            <div className="flex items-center gap-3 min-w-0">
              <span className="hidden md:inline text-xs text-[#5C5B57] truncate max-w-[240px]">
                {user.email}
              </span>
              <button
                type="button"
                onClick={() => {
                  void signOut(auth);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-medium text-[#141413] border border-[#D4D1C8] hover:border-[#141413] rounded-sm transition-colors shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 sm:py-10 lg:py-12">
        {!authReady || checkingAdmin ? (
          <div className="min-h-[320px] flex flex-col items-center justify-center gap-3 text-sm text-[#5C5B57]">
            <Loader2 className="w-6 h-6 animate-spin text-[#1A332C]" aria-hidden="true" />
            <span>Verificando acesso autorizado...</span>
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto bg-white border border-[#E2E0D9] rounded-sm p-6 sm:p-8 text-center space-y-5">
            <div className="flex justify-center">
              <BrandLogo size="header" />
            </div>
            <div>
              <h1 className="font-serif text-3xl font-medium text-[#141413]">
                Painel restrito da loja
              </h1>
              <p className="mt-2 text-sm text-[#5C5B57] leading-relaxed">
                Entre com a conta Google autorizada da Ótica Oculare para acompanhar os clientes que
                iniciaram atendimento pelo formulário do site.
              </p>
            </div>
            {authError && (
              <p className="text-xs text-[#991B1B] leading-relaxed" role="alert">
                {authError}
              </p>
            )}
            <button
              type="button"
              disabled={signingIn}
              onClick={() => {
                void handleGoogleSignIn();
              }}
              className="w-full min-h-[46px] px-5 py-3 text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] disabled:opacity-70 rounded-sm transition-colors"
            >
              {signingIn ? 'Abrindo login do Google...' : 'Entrar com conta Google autorizada'}
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="max-w-md mx-auto bg-white border border-[#E2E0D9] rounded-sm p-6 sm:p-8 text-center space-y-5">
            <ShieldAlert className="w-8 h-8 text-[#991B1B] mx-auto" aria-hidden="true" />
            <div>
              <h1 className="font-serif text-3xl font-medium text-[#141413]">Acesso restrito</h1>
              <p className="mt-2 text-sm text-[#5C5B57] leading-relaxed">
                A conta <strong className="font-medium text-[#141413]">{user.email}</strong> não
                possui permissão para acessar os atendimentos da Oculare.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  void handleGoogleSignIn();
                }}
                className="min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm transition-colors"
              >
                Trocar conta Google
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#141413] border border-[#D4D1C8] hover:border-[#141413] rounded-sm transition-colors"
              >
                Voltar ao site
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center gap-6 border-b border-[#E5E4DE]">
              <button
                type="button"
                onClick={() => setPanelSection('atendimentos')}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  panelSection === 'atendimentos'
                    ? 'border-[#1A332C] text-[#141413]'
                    : 'border-transparent text-[#5C5B57] hover:text-[#141413]'
                }`}
              >
                Atendimentos ({counts.todos})
              </button>
              <button
                type="button"
                onClick={() => setPanelSection('avaliacoes')}
                className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap inline-flex items-center gap-2 ${
                  panelSection === 'avaliacoes'
                    ? 'border-[#1A332C] text-[#141413]'
                    : 'border-transparent text-[#5C5B57] hover:text-[#141413]'
                }`}
              >
                <span>Avaliações ({reviewCounts.todas})</span>
                {reviewCounts.pendentes > 0 && (
                  <span className="px-1.5 py-0.5 text-[11px] font-medium bg-[#FEF8EE] text-[#7C4A03] border border-[#D97706]/35 rounded-sm tabular-nums">
                    {reviewCounts.pendentes} pendente{reviewCounts.pendentes === 1 ? '' : 's'}
                  </span>
                )}
              </button>
            </div>

            {panelSection === 'atendimentos' ? (
              <>
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5E4DE]">
                  <div>
                    <p className="text-xs font-medium text-[#1A332C] mb-2">
                      Gestão de atendimentos · Ótica Oculare
                    </p>
                    <h1 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#141413]">
                      Solicitações recebidas pelo site
                    </h1>
                    <p className="mt-2 text-sm text-[#5C5B57]">
                      Todo cliente que clica em iniciar atendimento no formulário aparece aqui, mesmo se
                      não concluir o envio no WhatsApp.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 sm:gap-6 border border-[#E2E0D9] bg-white rounded-sm px-3.5 sm:px-5 py-3 sm:py-3.5 w-full lg:w-auto shrink-0 tabular-nums">
                    <div>
                      <div className="text-[11px] text-[#5C5B57]">Todos</div>
                      <div className="font-serif text-xl sm:text-2xl font-medium text-[#141413]">
                        {counts.todos}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#5C5B57]">Novos</div>
                      <div className="font-serif text-xl sm:text-2xl font-medium text-[#1A332C]">
                        {counts.novos}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#5C5B57]">Recorrentes</div>
                      <div className="font-serif text-xl sm:text-2xl font-medium text-[#6E6D68]">
                        {counts.recorrentes}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto flex-nowrap border-b border-[#E5E4DE] md:border-b-0 pb-2 md:pb-0 -mx-1 px-1">
                    {(
                      [
                        { key: 'todos', label: `Todos (${counts.todos})` },
                        { key: 'novos', label: `Novos (${counts.novos})` },
                        { key: 'recorrentes', label: `Recorrentes (${counts.recorrentes})` },
                      ] as const
                    ).map((tab) => {
                      const active = customerFilter === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setCustomerFilter(tab.key)}
                          className={`pb-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                            active
                              ? 'border-[#1A332C] text-[#141413]'
                              : 'border-transparent text-[#5C5B57] hover:text-[#141413]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full md:w-72">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8E8C84]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar nome ou telefone"
                      className="w-full min-h-[42px] pl-9 pr-3.5 py-2 text-base sm:text-sm bg-white border border-[#DCDAD2] rounded-sm text-[#141413] placeholder:text-[#8E8C84] focus:outline-none focus:border-[#1A332C]"
                    />
                  </div>
                </div>

                {loadingRequests ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#5C5B57]">
                    <Loader2 className="w-6 h-6 animate-spin text-[#1A332C]" aria-hidden="true" />
                    <span>Carregando atendimentos...</span>
                  </div>
                ) : filteredRequests.length === 0 ? (
                  <div className="bg-white border border-[#E2E0D9] rounded-sm p-10 text-center">
                    <p className="font-serif text-2xl font-medium text-[#141413]">
                      Nenhum atendimento encontrado
                    </p>
                    <p className="mt-2 text-sm text-[#5C5B57]">
                      {requests.length === 0
                        ? 'Assim que os clientes preencherem o formulário no site, os contatos aparecerão aqui.'
                        : 'Tente mudar o filtro ou limpar o termo de busca.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredRequests.map((item) => (
                      <RequestCard
                        key={item.id}
                        item={item}
                        customerMeta={
                          customerMetaById.get(item.id) ?? {
                            totalSubmissions: 1,
                            contactOrder: 1,
                            isRecurring: false,
                          }
                        }
                        onStatusChange={updateConsultationStatus}
                        onSaveNote={updateConsultationInternalNote}
                        onDelete={deleteConsultationRequest}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E5E4DE]">
                  <div>
                    <p className="text-xs font-medium text-[#1A332C] mb-2">
                      Moderação de avaliações · Ótica Oculare
                    </p>
                    <h1 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#141413]">
                      Avaliações recebidas pelo site
                    </h1>
                    <p className="mt-2 text-sm text-[#5C5B57]">
                      A nota média pública começa em 5.0 e é recalculada automaticamente conforme você
                      aprova ou oculta avaliações aqui.
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 sm:gap-6 border border-[#E2E0D9] bg-white rounded-sm px-3.5 sm:px-5 py-3 sm:py-3.5 w-full lg:w-auto shrink-0 tabular-nums">
                    <div>
                      <div className="text-[11px] text-[#5C5B57]">Média pública</div>
                      <div className="font-serif text-xl sm:text-2xl font-medium text-[#141413]">
                        {reviewStats.average.toFixed(1)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#5C5B57]">Pendentes</div>
                      <div className="font-serif text-xl sm:text-2xl font-medium text-[#7C4A03]">
                        {reviewCounts.pendentes}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#5C5B57]">Publicadas</div>
                      <div className="font-serif text-xl sm:text-2xl font-medium text-[#1A332C]">
                        {reviewCounts.aprovadas}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto flex-nowrap border-b border-[#E5E4DE] md:border-b-0 pb-2 md:pb-0">
                  {(
                    [
                      { key: 'todas', label: `Todas (${reviewCounts.todas})` },
                      { key: 'pendente', label: `Pendentes (${reviewCounts.pendentes})` },
                      { key: 'aprovado', label: `Publicadas (${reviewCounts.aprovadas})` },
                    ] as const
                  ).map((tab) => {
                    const active = reviewFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setReviewFilter(tab.key)}
                        className={`pb-1.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                          active
                            ? 'border-[#1A332C] text-[#141413]'
                            : 'border-transparent text-[#5C5B57] hover:text-[#141413]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {loadingReviews ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#5C5B57]">
                    <Loader2 className="w-6 h-6 animate-spin text-[#1A332C]" aria-hidden="true" />
                    <span>Carregando avaliações...</span>
                  </div>
                ) : filteredReviews.length === 0 ? (
                  <div className="bg-white border border-[#E2E0D9] rounded-sm p-10 text-center">
                    <p className="font-serif text-2xl font-medium text-[#141413]">
                      Nenhuma avaliação encontrada
                    </p>
                    <p className="mt-2 text-sm text-[#5C5B57]">
                      {reviews.length === 0
                        ? 'Assim que os clientes enviarem avaliações pelo site, elas aparecerão aqui para aprovação.'
                        : 'Nenhuma avaliação corresponde ao filtro selecionado.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredReviews.map((item) => (
                      <ReviewModerationCard
                        key={item.id}
                        item={item}
                        onStatusChange={updateReviewStatus}
                        onDelete={deleteCustomerReview}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {ownerMode && (
              <section className="pt-8 border-t border-[#E5E4DE]">
                <div className="bg-white border border-[#E2E0D9] rounded-sm p-5 sm:p-6 space-y-5">
                  <div>
                    <h2 className="font-serif text-2xl font-medium text-[#141413]">
                      Equipe autorizada
                    </h2>
                    <p className="mt-1 text-sm text-[#5C5B57]">
                      Como administrador principal ({OWNER_ADMIN_EMAIL}), você pode liberar outros
                      e-mails Google da equipe para acessar este painel.
                    </p>
                  </div>

                  <form onSubmit={handleAddMember} className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      value={newMemberEmail}
                      onChange={(e) => setNewMemberEmail(e.target.value)}
                      placeholder="vendedora@gmail.com"
                      required
                      className="flex-1 min-h-[44px] px-3.5 py-2 text-base sm:text-sm bg-[#F8F8F6] border border-[#DCDAD2] rounded-sm text-[#141413] placeholder:text-[#8E8C84] focus:outline-none focus:border-[#1A332C]"
                    />
                    <button
                      type="submit"
                      disabled={addingMember}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#1A332C] hover:bg-[#132620] rounded-sm transition-colors shrink-0"
                    >
                      <UserPlus className="w-4 h-4" aria-hidden="true" />
                      <span>{addingMember ? 'Autorizando...' : 'Autorizar e-mail'}</span>
                    </button>
                  </form>

                  {teamFeedback && <p className="text-xs text-[#1A332C]">{teamFeedback}</p>}

                  {teamMembers.length > 0 && (
                    <ul className="divide-y divide-[#EAE8E2] border-t border-[#EAE8E2]">
                      {teamMembers.map((member) => (
                        <li
                          key={member.email}
                          className="py-3 flex flex-col min-[420px]:flex-row min-[420px]:items-center justify-between gap-2 min-[420px]:gap-4 text-sm"
                        >
                          <span className="text-[#141413] break-all">{member.email}</span>
                          <button
                            type="button"
                            onClick={() => {
                              void removeAdminMember(member.email);
                            }}
                            className="text-xs font-medium text-[#6E6D68] hover:text-[#991B1B] shrink-0"
                          >
                            Remover acesso
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
