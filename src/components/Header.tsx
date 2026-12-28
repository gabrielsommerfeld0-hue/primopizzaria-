import { useEffect, useState } from 'react';
import { Menu, ShoppingCart, X } from 'lucide-react';
import { PrimoLogo } from './PrimoLogo';

interface HeaderProps {
  cartCount: number;
  activeSection?: string;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenConfigurator: () => void;
}

const NAV_ITEMS = [
  { label: 'Início', id: 'inicio' },
  { label: 'Cardápio', id: 'cardapio' },
  { label: 'Nossa Pizzaria', id: 'nossa-pizzaria' },
  { label: 'Contato', id: 'contato' },
];

export function Header({
  cartCount,
  activeSection = 'inicio',
  onOpenCart,
  onNavigateSection,
  onOpenConfigurator,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
        scrolled || mobileMenuOpen
          ? 'bg-[#111111]/95 backdrop-blur-md border-b border-white/10 shadow-lg shadow-black/40'
          : 'bg-gradient-to-b from-[#111111]/90 via-[#111111]/45 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Official PRIMO PIZZERIA logo */}
        <button
          type="button"
          onClick={() => handleLinkClick('inicio')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C32C] rounded-md shrink-0 whitespace-nowrap"
          aria-label="PRIMO PIZZERIA — Ir para o início"
        >
          <PrimoLogo variant="light" size="sm" />
        </button>

        {/* Zone 2: Minimalist centered navigation with yellow active bar */}
        <nav
          className="hidden md:flex items-center gap-8 text-sm font-medium"
          aria-label="Navegação principal"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#F2C32C] font-semibold'
                    : 'text-[#F5F5F2]/85 hover:text-[#F5F5F2]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[2px] bg-[#F2C32C] rounded-full transition-transform origin-left duration-200 ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Yellow PEDIR AGORA primary action with live cart counter */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={cartCount > 0 ? onOpenCart : () => handleLinkClick('cardapio')}
            className="inline-flex items-center gap-2.5 px-4 sm:px-6 py-2.5 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-xs sm:text-sm hover:bg-[#FFCF3F] transition-colors cursor-pointer whitespace-nowrap shrink-0 min-h-[42px] shadow-md shadow-[#F2C32C]/15"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>{cartCount > 0 ? `Pedir Agora (${cartCount})` : 'Pedir Agora'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden w-11 h-11 rounded-full border border-white/15 bg-white/5 text-[#F5F5F2] flex items-center justify-center hover:border-[#F2C32C]/50 transition-colors cursor-pointer shrink-0"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden bg-[#111111] border-t border-white/10 px-5 py-5 flex flex-col gap-1"
          aria-label="Navegação mobile"
        >
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className={`text-left py-3 px-2 text-base font-medium border-b border-white/5 transition-colors cursor-pointer ${
                activeSection === item.id ? 'text-[#F2C32C]' : 'text-[#F5F5F2]/90'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenConfigurator();
            }}
            className="text-left py-3 px-2 text-base font-display font-bold text-[#F2C32C] cursor-pointer"
          >
            Monte sua Pizza (Meio a Meio)
          </button>
        </nav>
      )}
    </header>
  );
}
