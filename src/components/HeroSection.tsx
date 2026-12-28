import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Award, Bike, Heart, MapPin, Pizza, Smile, UtensilsCrossed } from 'lucide-react';
import { ASSETS } from '../data/defaultCatalog';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onViewMenu: () => void;
  onStartOrder: () => void;
  deliveryTime?: string;
  isOpen: boolean;
}

const VALUE_ITEMS = [
  { icon: Pizza, label: 'Ingredientes Selecionados' },
  { icon: Heart, label: 'Qualidade em Cada Fatia' },
  { icon: Bike, label: 'Entrega Rápida' },
  { icon: Smile, label: 'Sua Satisfação é a Nossa Prioridade' },
];

export function HeroSection({
  onViewMenu,
  onStartOrder,
  deliveryTime,
  isOpen,
}: HeroSectionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const onScroll = () => {
        if (!bgRef.current) return;
        const y = Math.min(window.scrollY, 640);
        gsap.set(bgRef.current, { y: y * 0.12 });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="bg-[#111111]">
      <section
        id="inicio"
        className="relative min-h-[86vh] lg:min-h-[760px] max-h-[900px] w-full bg-[#111111] text-[#F5F5F2] overflow-hidden flex items-center"
      >
        {/* Dramatic full-bleed dark cheese-pull pizza backdrop */}
        <div
          ref={bgRef}
          className="absolute inset-0 -top-6 -bottom-6 will-change-transform"
        >
          <SafeImage
            src={ASSETS.heroCheesePull}
            alt="Pizza artesanal de pepperoni da PRIMO PIZZERIA com queijo derretido saindo do forno"
            loading="eager"
            className="w-full h-full object-cover object-[76%_center] sm:object-[70%_center]"
          />
          {/* Scrim preserving crisp readability on the left while letting pizza glow on the right */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#111111] via-[#111111]/82 to-[#111111]/12"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-[#111111]/45"
            aria-hidden="true"
          />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full pt-28 pb-16 lg:pt-32 lg:pb-20">
          <div className="max-w-xl lg:max-w-2xl">
            <p className="hero-reveal inline-flex items-center gap-2 text-sm font-medium text-[#F5F5F2]/90 mb-5">
              <MapPin className="w-4 h-4 text-[#F2C32C] shrink-0" />
              <span>São Caetano do Sul</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-[#A9A9A5] text-xs sm:text-sm">
                {isOpen ? 'Aberto para pedidos' : 'Fechado no momento'}
              </span>
            </p>

            <h1
              className="hero-reveal font-display font-black italic uppercase tracking-tight leading-[1.02] mb-5"
              style={{ fontSize: 'clamp(2.5rem, 5.4vw, 4.45rem)', textWrap: 'balance' }}
            >
              <span className="block text-[#F5F5F2]">Mais que pizza.</span>
              <span className="block text-[#F2C32C]">Bons momentos.</span>
            </h1>

            <p className="hero-reveal text-base sm:text-lg text-[#F5F5F2]/85 leading-relaxed max-w-[44ch] mb-8">
              Sabores que aproximam pessoas. Escolha sua pizza, personalize meio a meio e aproveite.
            </p>

            <div className="hero-reveal flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <button
                type="button"
                onClick={onViewMenu}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm sm:text-base hover:bg-[#FFCF3F] transition-colors cursor-pointer min-h-[52px] shadow-lg shadow-[#F2C32C]/20"
              >
                <UtensilsCrossed className="w-4 h-4 shrink-0" />
                Pedir Agora
              </button>

              <button
                type="button"
                onClick={onStartOrder}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full border border-[#F2C32C]/80 bg-[#111111]/60 backdrop-blur-sm text-[#F5F5F2] font-display font-semibold text-sm sm:text-base hover:bg-[#F2C32C]/15 transition-colors cursor-pointer min-h-[52px]"
              >
                <Pizza className="w-4 h-4 text-[#F2C32C] shrink-0" />
                Monte sua Pizza
              </button>
            </div>

            <p className="hero-reveal mt-8 text-xs sm:text-sm text-[#A9A9A5] flex items-center gap-2.5 flex-wrap">
              <Award className="w-4 h-4 text-[#F2C32C]/90 shrink-0" />
              <span>Entrega e retirada no balcão</span>
              {deliveryTime && (
                <>
                  <span aria-hidden="true" className="text-white/25">·</span>
                  <span className="tabular-nums">Previsão: {deliveryTime}</span>
                </>
              )}
              <span aria-hidden="true" className="text-white/25">·</span>
              <span>Av. Presidente Kennedy, 899</span>
            </p>
          </div>
        </div>

        {/* Subtle signature golden sweeping arc at the bottom of hero */}
        <svg
          viewBox="0 0 1440 44"
          fill="none"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-8 sm:h-11 pointer-events-none"
          aria-hidden="true"
        >
          <path
            d="M0 0C220 40 520 44 820 34C1080 25 1290 12 1440 4V44H0V0Z"
            fill="#111111"
          />
          <path
            d="M0 2C220 40 520 44 820 34C1080 25 1290 12 1440 4"
            stroke="#F2C32C"
            strokeOpacity="0.65"
            strokeWidth="2"
          />
        </svg>
      </section>

      {/* 4-column Value Strip matching master concept */}
      <div className="bg-[#111111] border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#F2C32C]/35">
          {VALUE_ITEMS.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center justify-start lg:justify-center gap-3.5 lg:px-5"
            >
              <Icon className="w-7 h-7 text-[#F2C32C] shrink-0 stroke-[1.7]" />
              <span className="text-xs sm:text-sm font-medium text-[#F5F5F2]/90 leading-snug max-w-[16ch]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
