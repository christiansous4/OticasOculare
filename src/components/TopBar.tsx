import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { label: 'Início', href: '#' },
  { label: 'Armações', href: '#armacoes' },
  { label: 'Canais e Consultoria', href: '#contato' },
  { label: 'Localização', href: '#localizacao' },
  { label: 'Avaliações', href: '#avaliacoes' },
  { label: 'Dúvidas', href: '#perguntas-frequentes' },
] as const;

export function TopBar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FCF9F2]/80 backdrop-blur-md border-b border-[#E3D7C3]/80">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6 lg:gap-8">
        <a
          href="#"
          aria-label="Oculare — Início"
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
        >
          <BrandLogo size="header" />
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-3.5 lg:gap-6 text-[13px] lg:text-sm font-medium text-[#4B463F]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-[#141413] transition-colors duration-150 whitespace-nowrap shrink-0 after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-[#141413] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1A332C]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 -mr-1.5 text-[#141413] hover:bg-[#EFE6D5] rounded-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#1A332C]"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E3D7C3] bg-[#FBF7EE]/96 backdrop-blur-md px-4 sm:px-6 py-3 max-h-[calc(100dvh-3.5rem)] overflow-y-auto">
          <nav aria-label="Navegação móvel" className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="min-h-[46px] flex items-center py-2.5 text-[15px] font-medium text-[#141413] border-b border-[#E8DEC9] last:border-b-0"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
