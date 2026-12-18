import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  EYEWEAR_SHOWCASE,
  EyewearShowcaseItem,
  WHATSAPP_PHONE,
} from '../data/oculareData';
import { ResilientImage } from './ResilientImage';
import { ScrollReveal } from './ScrollReveal';

function buildModelWhatsappUrl(item: EyewearShowcaseItem): string {
  const text = `Olá! Vi o modelo "${item.title}" (${item.brand}) no site da Oculare e gostaria de saber mais informações.`;
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
}

export function FrameShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [cycleId, setCycleId] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setPrefersReducedMotion(media.matches);
    syncPreference();
    media.addEventListener('change', syncPreference);
    return () => media.removeEventListener('change', syncPreference);
  }, []);

  const total = EYEWEAR_SHOWCASE.length;
  const activeItem = EYEWEAR_SHOWCASE[activeIndex];

  const selectIndex = (nextIndex: number) => {
    setActiveIndex(((nextIndex % total) + total) % total);
    setCycleId((prev) => prev + 1);
  };

  const handlePrev = () => selectIndex(activeIndex - 1);
  const handleNext = () => selectIndex(activeIndex + 1);

  const effectivelyPaused = isHovering || prefersReducedMotion;

  return (
    <section
      id="armacoes"
      className="py-12 sm:py-16 lg:py-24 bg-white/25 border-b border-[#D2D6D1] scroll-mt-16"
    >
      <div
        className="oculare-showcase-stage max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-10"
        data-paused={effectivelyPaused ? 'true' : 'false'}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-stretch">
          {/* Featured Editorial Stage */}
          <ScrollReveal className="lg:col-span-5">
            <div className="relative aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[580px] w-full overflow-hidden rounded-sm bg-[#EAE7E0] border border-[#E5E4DE]">
              {EYEWEAR_SHOWCASE.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <div
                    key={item.id}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                      isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <div
                      key={isActive ? `${item.id}-${cycleId}` : item.id}
                      className={`w-full h-full ${isActive ? 'animate-oculare-kenburns' : ''}`}
                    >
                      <ResilientImage
                        src={item.src}
                        alt={item.alt}
                        fallbackTitle={item.brand}
                        priority={index === 0}
                        style={{ objectPosition: item.objectPosition }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                );
              })}

              {/* Hairline auto-advance indicator */}
              {!prefersReducedMotion && (
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 inset-x-0 h-[2px] z-20 bg-[#141413]/10"
                >
                  <div
                    key={`${activeIndex}-${cycleId}`}
                    onAnimationEnd={handleNext}
                    className="h-full w-full bg-[#1A332C] animate-oculare-progress"
                  />
                </div>
              )}
            </div>
          </ScrollReveal>

          {/* Editorial Details & Curated 6-Frame Mosaic */}
          <ScrollReveal delayMs={80} className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-medium tracking-wide text-[#1A332C]">
                  Vitrine Oculare · Seleção da loja
                </p>
                <span className="text-xs font-medium tabular-nums text-[#5C5B57]">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </div>

              <div key={activeItem.id} className="mt-5 sm:mt-6 animate-oculare-fade-up">
                <div className="flex items-center gap-2 text-xs font-medium text-[#5C5B57]">
                  <span>{activeItem.brand}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.category}</span>
                </div>

                <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.12] font-medium tracking-tight text-[#141413] max-w-xl">
                  {activeItem.title}
                </h2>

                <p className="mt-3 sm:mt-4 text-sm sm:text-base leading-relaxed text-[#454440] max-w-xl">
                  {activeItem.description}
                </p>
              </div>

              <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-between gap-4">
                <a
                  href={buildModelWhatsappUrl(activeItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#1A332C] hover:bg-[#132620] text-[#F8F8F6] text-sm font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                >
                  <span>Consultar este modelo</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Armação anterior"
                    className="inline-flex items-center justify-center w-10 h-10 bg-white border border-[#E5E4DE] hover:border-[#1A332C] text-[#141413] rounded-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Próxima armação"
                    className="inline-flex items-center justify-center w-10 h-10 bg-white border border-[#E5E4DE] hover:border-[#1A332C] text-[#141413] rounded-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* 6-Frame Curated Selector Grid */}
            <div className="mt-8 sm:mt-10 pt-6 sm:pt-7 border-t border-[#E5E4DE]">
              <p className="text-xs font-medium text-[#5C5B57] mb-3.5">
                Modelos em destaque · toque para visualizar
              </p>

              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {EYEWEAR_SHOWCASE.map((item, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectIndex(index)}
                      aria-current={isActive ? 'true' : undefined}
                      aria-label={`Visualizar ${item.title} (${item.brand})`}
                      className="group/thumb text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                    >
                      <div
                        className={`relative aspect-[4/3] sm:aspect-[5/4] w-full overflow-hidden rounded-sm bg-[#EAE7E0] transition-all duration-300 ${
                          isActive
                            ? 'border border-[#1A332C] ring-1 ring-[#1A332C]/20 opacity-100'
                            : 'border border-[#E5E4DE] opacity-70 group-hover/thumb:opacity-100 group-hover/thumb:border-[#B6B4AC]'
                        }`}
                      >
                        <ResilientImage
                          src={item.src}
                          alt={item.alt}
                          fallbackTitle={item.brand}
                          style={{ objectPosition: item.objectPosition }}
                          className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isActive ? 'scale-[1.03]' : 'group-hover/thumb:scale-[1.04]'
                          }`}
                        />
                      </div>

                      <p
                        className={`mt-1.5 text-[11px] sm:text-xs font-medium truncate transition-colors duration-150 ${
                          isActive
                            ? 'text-[#141413]'
                            : 'text-[#5C5B57] group-hover/thumb:text-[#141413]'
                        }`}
                      >
                        {item.brand}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
