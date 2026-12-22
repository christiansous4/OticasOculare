import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import { ArrowUpRight } from 'lucide-react';
import {
  EDITORIAL_IMAGES,
  LOCATION_PIN_ICON,
  SOCIAL_LINKS,
  STORE_LOCATIONS,
} from './data/oculareData';
import { TopBar } from './components/TopBar';
import { ResilientImage } from './components/ResilientImage';
import { ConsultationForm } from './components/ConsultationForm';
import { BrandLogo } from './components/BrandLogo';
import { InstagramIcon, WhatsAppIcon } from './components/SocialIcons';
import { ScrollReveal } from './components/ScrollReveal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreAdminPanel } from './components/StoreAdminPanel';
import { FrameShowcase } from './components/FrameShowcase';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection } from './components/FaqSection';
import { OpticalMarquee } from './components/OpticalMarquee';
import { OpticalLensMark } from './components/OpticalLensMark';

function isPanelLocation(): boolean {
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return pathname === '/painel';
}

export default function App() {
  const [showAdminPanel, setShowAdminPanel] = useState<boolean>(() => isPanelLocation());

  useEffect(() => {
    const syncPanelRoute = () => {
      setShowAdminPanel(isPanelLocation());
    };
    window.addEventListener('popstate', syncPanelRoute);
    return () => {
      window.removeEventListener('popstate', syncPanelRoute);
    };
  }, []);

  useEffect(() => {
    if (showAdminPanel) {
      window.scrollTo(0, 0);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';

    const lenis = new Lenis({
      lerp: 0.052,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.85,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      if (href === '#') {
        event.preventDefault();
        lenis.scrollTo(0, { duration: 1.05 });
        return;
      }

      const section = document.querySelector(href);
      if (section instanceof HTMLElement) {
        event.preventDefault();
        const headerOffset = window.innerWidth < 640 ? -56 : -64;
        lenis.scrollTo(section, { offset: headerOffset, duration: 1.05 });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
    };
  }, [showAdminPanel]);

  const closeAdminPanel = () => {
    if (window.location.pathname.replace(/\/+$/, '').toLowerCase() === '/painel') {
      window.history.pushState(null, '', '/');
    }
    setShowAdminPanel(false);
  };

  if (showAdminPanel) {
    return (
      <ErrorBoundary onReset={closeAdminPanel}>
        <StoreAdminPanel onBackToSite={closeAdminPanel} />
      </ErrorBoundary>
    );
  }

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col bg-[#FAF6EE] text-[#141413]">
      <TopBar />

      <main className="flex-1">
        {/* 1. Hero da Loja — Claro (Marfim Quente → Champanhe Claro) */}
        <section className="bg-[radial-gradient(ellipse_at_top_left,_#FFFDF9_0%,_transparent_58%),linear-gradient(145deg,_#FDFBF6_0%,_#F6EFE1_55%,_#EDE1CE_100%)]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-4 pb-7 sm:py-10 lg:py-10 xl:py-14 2xl:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 xl:gap-12 items-center lg:items-stretch">
              {/* Store copy (below image on mobile, left column on desktop) */}
              <ScrollReveal className="order-2 lg:order-1 lg:col-span-6 flex flex-col justify-center text-center lg:text-left py-0.5 sm:py-2 lg:py-3">
                <div className="mx-auto lg:mx-0 max-w-md lg:max-w-xl">
                  <OpticalLensMark />
                  <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] text-[#1A332C] mb-2 sm:mb-3.5">
                    Ótica Oculare · Timon – MA
                  </p>

                  <h1 className="font-serif text-[clamp(1.7rem,3.6vw,3.65rem)] lg:text-[clamp(2.25rem,3.6vw,3.65rem)] leading-[1.12] lg:leading-[1.08] font-medium tracking-tight text-[#141413]">
                    Seu novo olhar começa com a armação certa
                  </h1>

                  <p className="mt-3 sm:mt-4 lg:mt-5 text-[14px] sm:text-[15px] lg:text-base leading-relaxed text-[#45413A] max-w-md lg:max-w-lg mx-auto lg:mx-0">
                    Laboratório próprio, armações selecionadas e lentes sob medida com opções
                    nacionais.
                  </p>

                  <p className="mt-4 sm:mt-5 lg:mt-6 pt-3.5 sm:pt-4 border-t border-[#DFD2BC]/75 text-[11px] sm:text-xs font-medium tracking-wide text-[#1A332C]/85 max-w-md lg:max-w-lg mx-auto lg:mx-0 leading-relaxed">
                    Grau e Solar · Até 10x sem juros · Atendimento presencial e online
                  </p>
                </div>
              </ScrollReveal>

              {/* Campaign visual with continuous slow lens drift & glass reflection sheen */}
              <ScrollReveal delayMs={80} className="order-1 lg:order-2 lg:col-span-6">
                <div className="relative w-full h-full min-h-[210px] sm:min-h-[300px] lg:min-h-[360px] xl:min-h-[450px] lg:max-h-[70vh] aspect-[4/3] sm:aspect-[16/10] lg:aspect-[5/4] xl:aspect-auto overflow-hidden rounded-sm bg-[#EDE3D2] border border-[#DFD2BC] shadow-[0_10px_30px_rgba(68,53,34,0.08)]">
                  <div className="w-full h-full animate-oculare-hero-drift">
                    <ResilientImage
                      src={EDITORIAL_IMAGES.hero}
                      alt="Mulher sorrindo usando armação Oculare em ambiente arquitetônico de concreto e travertino iluminado por luz natural"
                      fallbackTitle="Oculare"
                      priority
                      className="w-full h-full object-cover object-[50%_20%]"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-[linear-gradient(90deg,transparent_0%,rgba(255,253,249,0.28)_50%,transparent_100%)] animate-oculare-photo-sheen"
                  />
                </div>
              </ScrollReveal>
            </div>
          </div>

          <OpticalMarquee />
        </section>

        {/* 2. Vitrine de Armações com Animação Suave */}
        <FrameShowcase />

        {/* 3. Canais Oficiais Minimalistas & Formulário de Contato — Claro (Marfim Quente → Areia Suave) */}
        <section
          id="contato"
          className="py-10 sm:py-14 lg:py-16 xl:py-22 bg-[radial-gradient(ellipse_at_bottom_left,_#FFFDF8_0%,_transparent_58%),linear-gradient(145deg,_#FCF9F2_0%,_#F5EDE0_52%,_#EAE0CE_100%)] scroll-mt-14 sm:scroll-mt-16"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-10 xl:gap-16 items-start">
              {/* Minimalist channels column */}
              <ScrollReveal className="lg:col-span-5">
                <p className="text-[11px] sm:text-xs font-medium text-[#59534B] mb-2.5 sm:mb-3">
                  Canais oficiais
                </p>
                <h2 className="font-serif text-[clamp(1.75rem,3.2vw,2.35rem)] leading-[1.14] font-medium tracking-tight text-[#141413]">
                  Converse diretamente com a Oculare
                </h2>
                <p className="mt-3 sm:mt-4 text-[15px] sm:text-base leading-relaxed text-[#45413A]">
                  Atendimento direto para envio de receita, indicação de armações e acompanhamento
                  do seu pedido.
                </p>

                <div className="mt-7 sm:mt-9 lg:mt-10 border-y border-[#DFD2BC] divide-y divide-[#DFD2BC]">
                  <a
                    href={SOCIAL_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group py-4 sm:py-5 lg:py-6 flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
                      <WhatsAppIcon className="w-6 h-6 transition-transform duration-200 group-hover:scale-105" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#141413] group-hover:text-[#1A332C] transition-colors">
                          WhatsApp Oculare
                        </div>
                        <p className="mt-0.5 text-xs text-[#59534B] leading-snug">
                          Atendimento sem sair de casa
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1A332C] whitespace-nowrap shrink-0">
                      <span>Conversar</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>

                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group py-4 sm:py-5 lg:py-6 flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
                      <InstagramIcon className="w-6 h-6 transition-transform duration-200 group-hover:scale-105" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#141413] group-hover:text-[#1A332C] transition-colors break-words">
                          @oculareoficial
                        </div>
                        <p className="mt-0.5 text-xs text-[#59534B] leading-snug">
                          Novidades e combinações no Instagram
                        </p>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#141413] whitespace-nowrap shrink-0">
                      <span>Seguir</span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </a>
                </div>

                <p className="mt-6 text-xs text-[#59534B]">
                  Facilitamos sua consulta
                </p>
              </ScrollReveal>

              {/* Minimalist consultation form */}
              <ScrollReveal delayMs={100} className="lg:col-span-7">
                <div id="consultoria">
                  <ConsultationForm />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* 4. Localização das Lojas — Médio (Champanhe Suave → Areia Champanhe Médio) */}
        <section
          id="localizacao"
          className="py-10 sm:py-14 lg:py-16 xl:py-20 bg-[radial-gradient(ellipse_at_top_left,_#F7EFE2_0%,_transparent_55%),linear-gradient(160deg,_#EFE4D1_0%,_#E4D5BE_52%,_#D8C6AA_100%)] border-t border-[#CFC0A7] scroll-mt-14 sm:scroll-mt-16"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
            <ScrollReveal className="mb-6 sm:mb-9 lg:mb-10">
              <p className="text-[11px] sm:text-xs font-medium text-[#4F4A42] mb-2">
                Nossas unidades · Timon – MA
              </p>
              <h2 className="font-serif text-[clamp(1.75rem,3.2vw,2.35rem)] leading-[1.14] font-medium tracking-tight text-[#141413]">
                Onde nos encontrar
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 lg:gap-6 xl:gap-8">
              {STORE_LOCATIONS.map((store, index) => (
                <ScrollReveal key={store.id} delayMs={index * 90} className="h-full">
                  <a
                    href={store.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group h-full bg-[linear-gradient(145deg,rgba(255,252,246,0.58)_0%,rgba(239,227,208,0.38)_100%)] hover:bg-[linear-gradient(145deg,rgba(255,252,246,0.74)_0%,rgba(243,233,216,0.52)_100%)] backdrop-blur-md border border-white/70 ring-1 ring-[#C6B69B]/40 hover:border-[#1A332C] shadow-[0_10px_32px_rgba(68,53,34,0.07)] rounded-sm p-4 sm:p-6 lg:p-7 xl:p-8 flex flex-col justify-between gap-4 sm:gap-6 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                  >
                    <div className="flex flex-col min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between gap-3 sm:gap-4">
                      <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                        <span className="inline-flex items-center justify-center w-6 h-6 mt-0.5 sm:mt-1 overflow-hidden shrink-0">
                          <img
                            src={LOCATION_PIN_ICON}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 object-contain scale-125 mix-blend-multiply"
                          />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#141413]">
                            {store.name}
                          </h3>
                          {store.hours && store.hours.length > 0 && (
                            <div className="mt-1.5 space-y-0.5 text-xs font-medium tabular-nums text-[#1A332C]">
                              {store.hours.map((line) => (
                                <p key={line}>{line}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1A332C] whitespace-nowrap shrink-0 pl-9 min-[420px]:pl-0 min-[420px]:pt-1">
                        <span>Ver mapa</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <p className="pt-3.5 sm:pt-4 border-t border-[#C9B99F]/55 text-xs sm:text-sm text-[#3F3B34] leading-relaxed">
                      {store.address}
                    </p>
                  </a>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Avaliações de Clientes com Média Dinâmica */}
        <ReviewsSection />

        {/* 6. Perguntas Frequentes — Claro (Marfim Quente → Areia Suave) */}
        <FaqSection />
      </main>

      {/* Quiet Footer — Claro (Marfim Champanhe Suave) */}
      <footer className="border-t border-[#D3C4AC] bg-[linear-gradient(180deg,_#F6EFE2_0%,_#ECE0CC_100%)]">
        <ScrollReveal className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-7 sm:pt-9 lg:pt-10 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:pb-9 lg:pb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
          <div>
            <a href="#" aria-label="Oculare — Início" className="inline-block">
              <BrandLogo size="footer" />
            </a>
            <p className="mt-2 text-xs text-[#4F4A42] leading-relaxed">
              Ótica Oculare · Cocais Shopping e Parque Alvorada — Timon, MA
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#59534B]">
            <span>© 2026 Oculare. Todos os direitos reservados.</span>
          </div>
        </ScrollReveal>
      </footer>
    </div>
  );
}
