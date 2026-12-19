import { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/oculareData';
import { ScrollReveal } from './ScrollReveal';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="perguntas-frequentes"
      className="py-10 sm:py-14 lg:py-16 xl:py-22 bg-[radial-gradient(ellipse_at_top_right,_#FFFDF9_0%,_transparent_56%),linear-gradient(155deg,_#FCF9F2_0%,_#F5EDE0_58%,_#EFE4D2_100%)] border-t border-[#DFD2BC] scroll-mt-14 sm:scroll-mt-16"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 xl:gap-16 items-start">
          {/* Editorial heading column */}
          <ScrollReveal className="lg:col-span-4">
            <p className="text-[11px] sm:text-xs font-medium tracking-wide text-[#1A332C] mb-2.5 sm:mb-3">
              Perguntas frequentes
            </p>
            <h2 className="font-serif text-[clamp(1.75rem,3.2vw,2.35rem)] leading-[1.14] font-medium tracking-tight text-[#141413]">
              Dúvidas comuns
            </h2>
            <p className="mt-3 sm:mt-4 text-[15px] sm:text-base leading-relaxed text-[#45413A] max-w-sm">
              Informações rápidas sobre pagamento, atendimento e nossas unidades em Timon.
            </p>

            <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
              <a
                href="#contato"
                className="inline-flex items-center gap-1 text-[#1A332C] hover:text-[#132620] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
              >
                <span>Meios de contato</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="#localizacao"
                className="inline-flex items-center gap-1 text-[#45413A] hover:text-[#141413] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
              >
                <span>Lojas físicas</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </ScrollReveal>

          {/* Minimalist hairline accordion */}
          <ScrollReveal delayMs={80} className="lg:col-span-8">
            <div className="border-y border-[#D8CBB4] divide-y divide-[#D8CBB4]">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                const panelId = `faq-panel-${item.id}`;
                const triggerId = `faq-trigger-${item.id}`;

                return (
                  <div key={item.id}>
                    <h3 className="m-0">
                      <button
                        id={triggerId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(item.id)}
                        className="group w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A332C]"
                      >
                        <span className="font-serif text-xl sm:text-2xl font-medium leading-snug text-[#141413] group-hover:text-[#1A332C] transition-colors">
                          {item.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center w-8 h-8 shrink-0 text-[#1A332C] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'rotate-45' : 'rotate-0'
                          }`}
                        >
                          <Plus className="w-4 h-4" />
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-5 sm:pb-6 pr-2 sm:pr-10 text-sm sm:text-[15px] leading-relaxed text-[#45413A] max-w-2xl">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
