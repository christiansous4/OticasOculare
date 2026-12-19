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
      className="py-10 sm:py-14 lg:py-14 xl:py-20 bg-[radial-gradient(ellipse_at_top_right,_#FAF4E8_0%,_transparent_56%),linear-gradient(160deg,_#F0E5D3_0%,_#E6D7C0_52%,_#D9C7AC_100%)] border-b border-[#CFC0A7] scroll-mt-14 sm:scroll-mt-16"
    >
      <div
        className="oculare-showcase-stage max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10"
        data-paused={effectivelyPaused ? 'true' : 'false'}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 xl:gap-14 items-stretch">
          {/* Featured Editorial Stage */}
          <ScrollReveal className="lg:col-span-5">
            <div className="relative aspect-[4/3] sm:aspect-[5/4] md:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px] xl:min-h-[520px] lg:max-h-[72vh] w-full overflow-hidden rounded-sm bg-[#E6D9C4]/50 border border-white/60 shadow-[0_12px_36px_rgba(68,53,34,0.08)]">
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
          <ScrollReveal delayMs={80} className="lg:col-span-7 flex flex-col justify-between min-w-0">
            <div>
              <p className="text-[11px] sm:text-xs font-medium tracking-wide text-[#1A332C]">
                Vitrine Oculare · Seleção da loja
              </p>

              <div key={activeItem.id} className="mt-3.5 sm:mt-5 lg:mt-4 xl:mt-6 animate-oculare-fade-up">
                <div className="flex items-center gap-2 text-xs font-medium text-[#4F4A42]">
                  <span>{activeItem.brand}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeItem.category}</span>
                </div>

                <h2 className="mt-1.5 sm:mt-2 font-serif text-[clamp(1.7rem,3.3vw,2.6rem)] leading-[1.12] font-medium tracking-tight text-[#141413] max-w-xl">
                  {activeItem.title}
                </h2>

                <p className="mt-2.5 sm:mt-3.5 lg:mt-3 xl:mt-4 text-sm sm:text-base leading-relaxed text-[#3F3B34] max-w-xl">
                  {activeItem.description}
                </p>
              </div>

              <div className="mt-5 sm:mt-6 lg:mt-5 xl:mt-7 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                <a
                  href={buildModelWhatsappUrl(activeItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 flex-1 min-[420px]:flex-initial px-4 sm:px-5 py-2.5 min-h-[44px] bg-[#1A332C] hover:bg-[#132620] text-[#FAF6EE] text-xs sm:text-sm font-medium rounded-sm transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                >
                  <span>Consultar este modelo</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Armação anterior"
                    className="inline-flex items-center justify-center w-10 h-10 bg-[#FCF9F2]/60 hover:bg-[#FCF9F2]/85 backdrop-blur-md border border-[#C9B99F]/70 hover:border-[#1A332C] text-[#141413] rounded-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Próxima armação"
                    className="inline-flex items-center justify-center w-10 h-10 bg-[#FCF9F2]/60 hover:bg-[#FCF9F2]/85 backdrop-blur-md border border-[#C9B99F]/70 hover:border-[#1A332C] text-[#141413] rounded-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* 6-Frame Curated Selector Grid */}
            <div className="mt-6 sm:mt-8 lg:mt-6 xl:mt-10 pt-5 sm:pt-6 xl:pt-7 border-t border-[#C9B99F]/60">
              <p className="text-xs font-medium text-[#4F4A42] mb-3 sm:mb-3.5">
                Modelos em destaque · toque para visualizar
              </p>

              <div className="grid grid-cols-2 min-[420px]:grid-cols-3 gap-2.5 sm:gap-3.5 lg:gap-4">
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
                        className={`relative aspect-[4/3] sm:aspect-[5/4] w-full overflow-hidden rounded-sm bg-[#EFE6D5]/60 transition-all duration-300 ${
                          isActive
                            ? 'border border-[#1A332C] ring-1 ring-[#1A332C]/25 opacity-100'
                            : 'border border-white/60 opacity-80 group-hover/thumb:opacity-100 group-hover/thumb:border-[#A8977D]'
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
                            : 'text-[#4F4A42] group-hover/thumb:text-[#141413]'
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
