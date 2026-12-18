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
        lenis.scrollTo(section, { offset: -64, duration: 1.05 });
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
        {/* 1. Hero Editorial — Claro (Marfim Quente → Champanhe Claro) */}
        <section className="bg-[radial-gradient(ellipse_at_top_left,_#FFFDF9_0%,_transparent_58%),linear-gradient(145deg,_#FDFBF6_0%,_#F6EFE1_55%,_#EDE1CE_100%)] border-b border-[#DFD2BC]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              {/* Editorial copy column */}
              <ScrollReveal className="lg:col-span-6 flex flex-col justify-center py-1 sm:py-2 lg:py-4">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#1A332C] mb-3 sm:mb-4">
                    Ótica Oculare · Timon – MA
                  </p>

                  <h1 className="font-serif text-[clamp(2rem,4.4vw,3.85rem)] leading-[1.08] font-medium tracking-tight text-[#141413] max-w-xl">
                    Seu novo olhar começa com a armação certa
                  </h1>

                  <p className="mt-4 sm:mt-5 text-base leading-relaxed text-[#45413A] max-w-lg">
                    Na Oculare, contamos com laboratório próprio, modelos variados de armações e
                    lentes com opções nacionais.
                  </p>

                  <p className="mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-[#DFD2BC] text-xs text-[#59534B] max-w-lg leading-relaxed">
                    Grau e Solar · Lentes sob medida · Atendimento presencial e pelo WhatsApp
                  </p>
                </div>
              </ScrollReveal>

              {/* Campaign visual column */}
              <ScrollReveal delayMs={80} className="lg:col-span-6">
                <div className="w-full h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[480px] aspect-[4/3] lg:aspect-auto overflow-hidden rounded-sm bg-[#EDE3D2] border border-[#DFD2BC]">
                  <ResilientImage
                    src={EDITORIAL_IMAGES.hero}
                    alt="Mulher sorrindo usando armação Oculare em ambiente arquitetônico de concreto e travertino iluminado por luz natural"
                    fallbackTitle="Oculare"
                    priority
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                </div>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* 2. Vitrine de Armações com Animação Suave */}
        <FrameShowcase />

        {/* 3. Canais Oficiais Minimalistas & Formulário de Contato — Claro (Marfim Quente → Areia Suave) */}
        <section
          id="contato"
          className="py-12 sm:py-16 lg:py-24 bg-[radial-gradient(ellipse_at_bottom_left,_#FFFDF8_0%,_transparent_58%),linear-gradient(145deg,_#FCF9F2_0%,_#F5EDE0_52%,_#EAE0CE_100%)] scroll-mt-16"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 sm:gap-12 lg:gap-16 items-start">
              {/* Minimalist channels column */}
              <ScrollReveal className="lg:col-span-5">
                <p className="text-xs font-medium text-[#59534B] mb-3">Canais oficiais</p>
                <h2 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#141413]">
                  Converse diretamente com a Oculare
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#45413A]">
                  Atendimento direto para envio de receita, indicação de armações e acompanhamento
                  do seu pedido.
                </p>

                <div className="mt-10 border-y border-[#DFD2BC] divide-y divide-[#DFD2BC]">
                  <a
                    href={SOCIAL_LINKS.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group py-5 sm:py-6 flex items-center justify-between gap-3 sm:gap-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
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
                    className="group py-5 sm:py-6 flex items-center justify-between gap-3 sm:gap-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <InstagramIcon className="w-6 h-6 transition-transform duration-200 group-hover:scale-105" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#141413] group-hover:text-[#1A332C] transition-colors">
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
          className="py-12 sm:py-16 lg:py-20 bg-[radial-gradient(ellipse_at_top_left,_#F7EFE2_0%,_transparent_55%),linear-gradient(160deg,_#EFE4D1_0%,_#E4D5BE_52%,_#D8C6AA_100%)] border-t border-[#CFC0A7] scroll-mt-16"
        >
          <div className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-10">
            <ScrollReveal className="mb-8 sm:mb-10">
              <p className="text-xs font-medium text-[#4F4A42] mb-2">
                Nossas unidades · Timon – MA
              </p>
              <h2 className="font-serif text-3xl lg:text-4xl font-medium tracking-tight text-[#141413]">
                Onde nos encontrar
              </h2>
            </ScrollReveal>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 lg:gap-8">
              {STORE_LOCATIONS.map((store, index) => (
                <ScrollReveal key={store.id} delayMs={index * 90} className="h-full">
                  <a
                    href={store.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group h-full bg-[linear-gradient(145deg,rgba(255,252,246,0.58)_0%,rgba(239,227,208,0.38)_100%)] hover:bg-[linear-gradient(145deg,rgba(255,252,246,0.74)_0%,rgba(243,233,216,0.52)_100%)] backdrop-blur-md border border-white/70 ring-1 ring-[#C6B69B]/40 hover:border-[#1A332C] shadow-[0_10px_32px_rgba(68,53,34,0.07)] rounded-sm p-5 sm:p-6 lg:p-8 flex flex-col justify-between gap-5 sm:gap-6 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                  >
                    <div className="flex items-start justify-between gap-3 sm:gap-4">
                      <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
                        <span className="inline-flex items-center justify-center w-6 h-6 mt-1 overflow-hidden shrink-0">
                          <img
                            src={LOCATION_PIN_ICON}
                            alt=""
                            aria-hidden="true"
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 object-contain scale-125 mix-blend-multiply"
                          />
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-serif text-2xl font-medium text-[#141413]">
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

                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1A332C] whitespace-nowrap shrink-0 pt-1">
                        <span>Ver mapa</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <p className="pt-4 border-t border-[#C9B99F]/55 text-sm text-[#3F3B34]">
                      {store.address}
                    </p>
                  </a>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer — Claro (Marfim Champanhe Suave) */}
      <footer className="border-t border-[#D3C4AC] bg-[linear-gradient(180deg,_#F6EFE2_0%,_#ECE0CC_100%)]">
        <ScrollReveal className="max-w-[1280px] mx-auto px-5 sm:px-6 lg:px-10 py-8 sm:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6">
          <div>
            <a href="#" aria-label="Oculare — Início" className="inline-block">
              <BrandLogo size="footer" />
            </a>
            <p className="mt-2 text-xs text-[#4F4A42]">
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
