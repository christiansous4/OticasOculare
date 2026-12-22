import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ChevronDown, Loader2, Star } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import {
  computeReviewStats,
  CustomerReviewItem,
  getUnitLabel,
  REVIEW_UNITS,
  ReviewUnitId,
  submitCustomerReview,
  subscribeApprovedReviews,
} from '../lib/reviewService';

const RATING_LABELS: Record<number, string> = {
  1: 'Muito ruim',
  2: 'Regular',
  3: 'Bom',
  4: 'Muito bom',
  5: 'Excelente',
};

const INITIAL_VISIBLE_REVIEWS = 4;

function formatDatePtBr(date: Date | null): string {
  if (!date) return 'Recente';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function StarRatingDisplay({
  rating,
  size = 'md',
}: {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
}) {
  const iconClass =
    size === 'sm'
      ? 'w-3.5 h-3.5'
      : size === 'lg'
        ? 'w-5 h-5 sm:w-[22px] sm:h-[22px]'
        : 'w-4 h-4';

  const gapClass = size === 'lg' ? 'gap-1' : 'gap-0.5';

  return (
    <span
      className={`inline-flex items-center ${gapClass}`}
      aria-label={`Nota ${rating.toFixed(1)} de 5 estrelas`}
    >
      {[1, 2, 3, 4, 5].map((index) => {
        const fillRatio = Math.max(0, Math.min(1, rating - (index - 1)));
        const fillPercent = Math.round(fillRatio * 100);

        return (
          <span
            key={index}
            className={`relative inline-block ${iconClass} shrink-0`}
            aria-hidden="true"
          >
            <Star className={`${iconClass} text-[#4D6C61] fill-transparent stroke-[1.5]`} />
            {fillPercent > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star className={`${iconClass} text-[#E5D3B0] fill-[#E5D3B0] stroke-[1.5]`} />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<CustomerReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [unitFilter, setUnitFilter] = useState<'todas' | ReviewUnitId>('todas');
  const [showAll, setShowAll] = useState(false);

  const [author, setAuthor] = useState('');
  const [unitId, setUnitId] = useState<ReviewUnitId>('cocais-shopping');
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');

  const [formErrors, setFormErrors] = useState<{
    author?: string;
    comment?: string;
    submit?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeApprovedReviews(
      (items) => {
        setReviews(items);
        setLoading(false);
      },
      () => {
        // Keep the initial 5.0 state gracefully if Firestore cannot be reached
        setReviews([]);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const stats = useMemo(() => computeReviewStats(reviews), [reviews]);

  const filteredReviews = useMemo(() => {
    if (unitFilter === 'todas') return reviews;
    return reviews.filter((review) => review.unitId === unitFilter);
  }, [reviews, unitFilter]);

  const visibleReviews = useMemo(() => {
    if (showAll) return filteredReviews;
    return filteredReviews.slice(0, INITIAL_VISIBLE_REVIEWS);
  }, [filteredReviews, showAll]);

  const hasMoreReviews = filteredReviews.length > INITIAL_VISIBLE_REVIEWS;

  const unitCounts = useMemo(() => {
    let cocais = 0;
    let alvorada = 0;
    for (const r of reviews) {
      if (r.unitId === 'parque-alvorada') {
        alvorada += 1;
      } else {
        cocais += 1;
      }
    }
    return { todas: reviews.length, cocais, alvorada };
  }, [reviews]);

  const activeStarValue = hoveredRating ?? rating;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const cleanAuthor = author.trim();
    const cleanComment = comment.trim();
    const nextErrors: { author?: string; comment?: string; submit?: string } = {};

    if (cleanAuthor.length < 2) {
      nextErrors.author = 'Informe seu nome (mínimo de 2 caracteres).';
    }
    if (cleanComment.length < 10) {
      nextErrors.comment = 'Conte um pouco da sua experiência (mínimo de 10 caracteres).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setSubmitting(true);
    try {
      await submitCustomerReview({
        author: cleanAuthor,
        unitId,
        rating,
        comment: cleanComment,
      });
      setAuthor('');
      setComment('');
      setRating(5);
      setHoveredRating(null);
      setSubmittedSuccess(true);
    } catch {
      setFormErrors({
        submit:
          'Não foi possível enviar sua avaliação agora. Verifique sua conexão e tente novamente.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="avaliacoes"
      className="relative overflow-hidden py-12 sm:py-16 lg:py-20 xl:py-24 bg-[radial-gradient(ellipse_at_top_center,_rgba(229,211,176,0.12)_0%,_transparent_56%),radial-gradient(ellipse_at_bottom_right,_rgba(229,211,176,0.06)_0%,_transparent_52%),linear-gradient(165deg,_#223E36_0%,_#1A332C_46%,_#12241E_100%)] text-[#FBF7EF] scroll-mt-14 sm:scroll-mt-16"
    >
      {/* Subtle top edge mist matching #localizacao */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-8 sm:h-10 lg:h-12 opacity-40 bg-[linear-gradient(90deg,#E2D3BA_0%,#DECDB3_50%,#D8C6AA_100%)] [mask-image:linear-gradient(180deg,#000_0%,rgba(0,0,0,0.45)_30%,transparent_100%)] [-webkit-mask-image:linear-gradient(180deg,#000_0%,rgba(0,0,0,0.45)_30%,transparent_100%)]"
      />
      {/* Subtle bottom edge mist matching #perguntas-frequentes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 sm:h-10 lg:h-12 opacity-35 bg-[linear-gradient(90deg,#FAF4E8_0%,#F6EEE0_50%,#EFE4D2_100%)] [mask-image:linear-gradient(0deg,#000_0%,rgba(0,0,0,0.42)_30%,transparent_100%)] [-webkit-mask-image:linear-gradient(0deg,#000_0%,rgba(0,0,0,0.42)_30%,transparent_100%)]"
      />
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        {/* Top Editorial Band: Heading + Monumental 5.0 Anchor */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 sm:gap-8 pb-8 sm:pb-10 lg:pb-12 border-b border-[#E5D3B0]/20">
          <div className="max-w-lg">
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.1em] text-[#D8C5A2] mb-2.5 sm:mb-3">
              Experiência Oculare
            </p>
            <h2 className="font-serif text-[clamp(1.9rem,3.6vw,2.75rem)] leading-[1.1] font-medium tracking-tight text-[#FBF7EF]">
              Avaliações de clientes
            </h2>
          </div>

          <div className="flex items-center gap-5 sm:gap-7 shrink-0">
            <span className="font-serif text-[clamp(3.75rem,7vw,5.25rem)] leading-[0.9] font-medium tracking-tight text-[#FBF7EF] tabular-nums">
              {stats.average.toFixed(1)}
            </span>

            <div className="flex flex-col items-start gap-2 pt-1">
              <StarRatingDisplay rating={stats.average} size="lg" />
              {!loading && !stats.isInitialDefault && (
                <span className="text-xs font-medium text-[#D8D1C4] tabular-nums">
                  {stats.total === 1
                    ? '1 avaliação publicada'
                    : `${stats.total} avaliações publicadas`}
                </span>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Balanced 2-Column Content Split: Form (Left) + Editorial Reviews Feed (Right) */}
        <div className="mt-8 sm:mt-10 lg:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 xl:gap-16 items-stretch">
          {/* Left Column: Leave a Review Form */}
          <ScrollReveal className="lg:col-span-5 flex flex-col">
            {submittedSuccess ? (
              <div className="flex-1 flex flex-col justify-center bg-[linear-gradient(155deg,rgba(255,250,240,0.08)_0%,rgba(255,250,240,0.03)_100%)] border border-[#E5D3B0]/20 shadow-[0_14px_42px_rgba(7,16,13,0.28)] rounded-sm p-6 sm:p-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <CheckCircle2
                    className="w-5 h-5 text-[#E5D3B0] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-serif text-2xl sm:text-[26px] leading-snug font-medium text-[#FBF7EF]">
                      Obrigado pela sua avaliação
                    </h3>
                    <p className="mt-2.5 text-sm text-[#D4CEC2] leading-relaxed">
                      Sua avaliação foi registrada com sucesso e enviada para o painel da Oculare.
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E5D3B0]/20">
                  <button
                    type="button"
                    onClick={() => setSubmittedSuccess(false)}
                    className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-sm font-medium text-[#F5EFE3] border border-[#E5D3B0]/35 hover:border-[#E5D3B0] rounded-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5D3B0]"
                  >
                    Enviar outra avaliação
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  void handleSubmit(e);
                }}
                noValidate
                className="flex-1 bg-[linear-gradient(155deg,rgba(255,250,240,0.08)_0%,rgba(255,250,240,0.03)_100%)] border border-[#E5D3B0]/20 shadow-[0_14px_42px_rgba(7,16,13,0.28)] rounded-sm p-5 sm:p-7 xl:p-8 flex flex-col justify-between gap-5"
              >
                <div className="space-y-5">
                  <div>
                    <h3 className="font-serif text-2xl sm:text-[26px] leading-snug font-medium text-[#FBF7EF]">
                      Deixe sua avaliação
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#D4CEC2] leading-relaxed">
                      Conte como foi sua experiência com nossas armações, lentes ou atendimento.
                    </p>
                  </div>

                  {/* Star Rating Selector */}
                  <div className="pt-1 pb-4 border-b border-[#E5D3B0]/18">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[#F5EFE3]">Sua nota</span>
                      <span className="text-xs font-medium text-[#E5D3B0] tabular-nums">
                        {activeStarValue}.0 · {RATING_LABELS[activeStarValue]}
                      </span>
                    </div>
                    <div
                      role="radiogroup"
                      aria-label="Escolha sua nota de 1 a 5 estrelas"
                      className="mt-2.5 flex items-center justify-between gap-1 max-w-[260px]"
                      onMouseLeave={() => setHoveredRating(null)}
                    >
                      {[1, 2, 3, 4, 5].map((value) => {
                        const filled = value <= activeStarValue;
                        return (
                          <button
                            key={value}
                            type="button"
                            role="radio"
                            aria-checked={rating === value}
                            aria-label={`${value} ${value === 1 ? 'estrela' : 'estrelas'} — ${RATING_LABELS[value]}`}
                            onMouseEnter={() => setHoveredRating(value)}
                            onClick={() => setRating(value)}
                            className="p-2 -m-1 rounded-sm transition-transform duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5D3B0]"
                          >
                            <Star
                              className={`w-7 h-7 transition-colors duration-150 ${
                                filled
                                  ? 'text-[#E5D3B0] fill-[#E5D3B0]'
                                  : 'text-[#56766B] fill-transparent'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Author + Unit */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
                    <div className="min-w-0">
                      <label
                        htmlFor="review-author"
                        className="block text-xs font-medium text-[#F5EFE3] mb-1.5"
                      >
                        Seu nome
                      </label>
                      <input
                        id="review-author"
                        type="text"
                        maxLength={60}
                        autoComplete="name"
                        value={author}
                        onChange={(e) => {
                          setAuthor(e.target.value);
                          if (formErrors.author) {
                            setFormErrors((prev) => ({ ...prev, author: undefined }));
                          }
                        }}
                        placeholder="Ex.: Mariana Silva"
                        className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-[#12231E]/75 focus:bg-[#0F1E1A] border rounded-sm text-[#FBF7EF] placeholder:text-[#98A8A0] focus:outline-none focus:border-[#E5D3B0] transition-colors ${
                          formErrors.author ? 'border-[#F87171]' : 'border-[#E5D3B0]/25'
                        }`}
                      />
                      {formErrors.author && (
                        <p
                          className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FCA5A5]"
                          role="alert"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{formErrors.author}</span>
                        </p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="review-unit"
                        className="block text-xs font-medium text-[#F5EFE3] mb-1.5"
                      >
                        Unidade visitada
                      </label>
                      <div className="relative">
                        <select
                          id="review-unit"
                          value={unitId}
                          onChange={(e) => setUnitId(e.target.value as ReviewUnitId)}
                          className="w-full min-h-[44px] appearance-none pl-3.5 pr-9 py-2.5 text-base sm:text-sm bg-[#12231E]/75 focus:bg-[#0F1E1A] border border-[#E5D3B0]/25 rounded-sm text-[#FBF7EF] focus:outline-none focus:border-[#E5D3B0] transition-colors"
                        >
                          {REVIEW_UNITS.map((unit) => (
                            <option
                              key={unit.id}
                              value={unit.id}
                              className="bg-[#1A332C] text-[#FBF7EF]"
                            >
                              {unit.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D8C5A2]"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label htmlFor="review-comment" className="text-xs font-medium text-[#F5EFE3]">
                        Seu depoimento
                      </label>
                      <span className="text-[11px] text-[#C6C1B5] tabular-nums">
                        {comment.length}/320
                      </span>
                    </div>
                    <textarea
                      id="review-comment"
                      rows={4}
                      maxLength={320}
                      value={comment}
                      onChange={(e) => {
                        setComment(e.target.value);
                        if (formErrors.comment) {
                          setFormErrors((prev) => ({ ...prev, comment: undefined }));
                        }
                      }}
                      placeholder="Compartilhe como foi sua experiência com a Oculare."
                      className={`w-full px-3.5 py-2.5 text-base sm:text-sm bg-[#12231E]/75 focus:bg-[#0F1E1A] border rounded-sm text-[#FBF7EF] placeholder:text-[#98A8A0] focus:outline-none focus:border-[#E5D3B0] transition-colors resize-none ${
                        formErrors.comment ? 'border-[#F87171]' : 'border-[#E5D3B0]/25'
                      }`}
                    />
                    {formErrors.comment && (
                      <p
                        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FCA5A5]"
                        role="alert"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{formErrors.comment}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  {formErrors.submit && (
                    <p className="flex items-center gap-1.5 text-xs text-[#FCA5A5]" role="alert">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{formErrors.submit}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[46px] px-6 py-3 inline-flex items-center justify-center gap-2 text-center text-sm font-medium text-[#142620] bg-[#EDE1C9] hover:bg-[#F7EFE0] disabled:opacity-70 rounded-sm transition-colors duration-150 leading-snug whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5D3B0]"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                    <span>{submitting ? 'Enviando...' : 'Publicar avaliação'}</span>
                  </button>
                </div>
              </form>
            )}
          </ScrollReveal>

          {/* Right Column: Editorial Reviews Stream */}
          <ScrollReveal delayMs={80} className="lg:col-span-7 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5D3B0]/20">
              <h3 className="font-serif text-2xl sm:text-[26px] leading-snug font-medium text-[#FBF7EF]">
                O que nossos clientes dizem
              </h3>

              {reviews.length > 0 && (
                <div className="flex items-center gap-5 overflow-x-auto flex-nowrap pb-0.5">
                  {(
                    [
                      { key: 'todas', label: `Todas (${unitCounts.todas})` },
                      { key: 'cocais-shopping', label: `Cocais Shopping (${unitCounts.cocais})` },
                      {
                        key: 'parque-alvorada',
                        label: `Parque Alvorada (${unitCounts.alvorada})`,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = unitFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                          setUnitFilter(tab.key);
                          setShowAll(false);
                        }}
                        className={`pb-1 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5D3B0] ${
                          active
                            ? 'border-[#E5D3B0] text-[#FBF7EF]'
                            : 'border-transparent text-[#C6C1B5] hover:text-[#FBF7EF]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {loading ? (
              <div className="flex-1 min-h-[240px] flex items-center justify-center gap-2.5 text-sm text-[#D4CEC2]">
                <Loader2 className="w-4 h-4 animate-spin text-[#E5D3B0]" aria-hidden="true" />
                <span>Carregando avaliações...</span>
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center py-12 px-4 border-b border-[#E5D3B0]/20">
                <div className="mb-4 opacity-90">
                  <StarRatingDisplay rating={stats.average} size="md" />
                </div>
                <p className="font-serif text-2xl sm:text-[28px] leading-snug font-medium text-[#FBF7EF]">
                  {reviews.length === 0
                    ? 'Ainda não há avaliações publicadas'
                    : 'Nenhuma avaliação para esta unidade ainda'}
                </p>
                {reviews.length > 0 && (
                  <p className="mt-2.5 text-sm text-[#D4CEC2] max-w-sm">
                    Selecione outra unidade ou deixe a primeira avaliação para este endereço.
                  </p>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col">
                <div className="divide-y divide-[#E5D3B0]/18 border-b border-[#E5D3B0]/20">
                  {visibleReviews.map((review) => (
                    <article key={review.id} className="py-6 sm:py-7 first:pt-6">
                      <div className="flex items-center justify-between gap-4 mb-3.5">
                        <StarRatingDisplay rating={review.rating} size="sm" />
                        <span className="text-xs font-medium text-[#E5D3B0] tabular-nums">
                          {review.rating.toFixed(1)}
                        </span>
                      </div>

                      <blockquote className="font-serif text-xl sm:text-[23px] leading-[1.38] font-medium text-[#F5EFE3] break-words">
                        “{review.comment}”
                      </blockquote>

                      <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#C6C1B5]">
                        <span className="font-semibold text-[#FBF7EF]">{review.author}</span>
                        <span aria-hidden="true">·</span>
                        <span>{getUnitLabel(review.unitId)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatDatePtBr(review.createdAt)}</span>
                      </div>
                    </article>
                  ))}
                </div>

                {hasMoreReviews && (
                  <div className="pt-6">
                    <button
                      type="button"
                      onClick={() => setShowAll((prev) => !prev)}
                      className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 text-xs sm:text-sm font-medium text-[#F5EFE3] border border-[#E5D3B0]/35 hover:border-[#E5D3B0] rounded-sm transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5D3B0]"
                    >
                      {showAll
                        ? 'Mostrar menos'
                        : `Ver todas as avaliações (${filteredReviews.length})`}
                    </button>
                  </div>
                )}
              </div>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
