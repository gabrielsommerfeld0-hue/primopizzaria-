import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Pizza,
  Star,
} from 'lucide-react';
import { ASSETS } from '../data/defaultCatalog';
import type { Category, StoreConfig } from '../types';
import { PrimoLogo } from './PrimoLogo';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface CategoryStripProps {
  categories: Category[];
  onSelectCategory: (categoryId: string) => void;
}

const CATEGORY_PREVIEW_IMAGE: Record<string, string> = {
  tradicionais: ASSETS.calabresa,
  especiais: ASSETS.frangoCatupiry,
  premium: ASSETS.quatroQueijos,
  doces: ASSETS.chocolateMorango,
  bebidas: ASSETS.bebidasDark,
  combos: ASSETS.heroCheesePull,
};

export function CategoryShowcaseStrip({
  categories,
  onSelectCategory,
}: CategoryStripProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const shown = categories.filter((c) => c.active).slice(0, 5);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.cat-tile', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 82%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="py-16 sm:py-20 bg-[#111111] text-[#F5F5F2]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Flanked golden heading matching concept */}
        <div className="flex items-center gap-5 sm:gap-8 mb-3">
          <div className="flex-1 heading-rule" aria-hidden="true" />
          <h2 className="font-display font-black uppercase text-2xl sm:text-3xl tracking-tight text-center shrink-0">
            Nossas Pizzas
          </h2>
          <div className="flex-1 heading-rule" aria-hidden="true" />
        </div>
        <p className="text-center text-sm sm:text-base text-[#A9A9A5] mb-10">
          Uma variedade de sabores para todos os gostos.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {shown.map((cat) => {
            const img = CATEGORY_PREVIEW_IMAGE[cat.id] || ASSETS.margherita;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="cat-tile group relative aspect-[4/3] sm:aspect-[5/4] rounded-2xl overflow-hidden bg-[#181818] border border-white/10 hover:border-[#F2C32C]/70 transition-all duration-200 hover:-translate-y-1 cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2C32C]"
              >
                <SafeImage
                  src={img}
                  alt={cat.name}
                  categoryId={cat.id}
                  fallbackLabel={cat.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm sm:text-base text-[#F5F5F2] truncate">
                    {cat.name}
                  </span>
                  <span className="w-7 h-7 rounded-full border border-[#F2C32C]/75 text-[#F2C32C] flex items-center justify-center shrink-0 transition-colors group-hover:bg-[#F2C32C] group-hover:text-[#111111]">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface BuildYourOwnBannerProps {
  leftImage: string;
  rightImage: string;
  leftName?: string;
  rightName?: string;
  onOpenConfigurator: () => void;
  pricingRuleLabel: string;
}

export function BuildYourOwnBanner({
  leftImage,
  rightImage,
  leftName = 'Calabresa',
  rightName = 'Frango c/ Catupiry',
  onOpenConfigurator,
  pricingRuleLabel,
}: BuildYourOwnBannerProps) {
  return (
    <section className="py-16 sm:py-24 bg-[#181818] border-y border-white/8 text-[#F5F5F2] overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-5">
          <h2 className="font-display font-black uppercase italic leading-[0.98] tracking-tight text-4xl sm:text-5xl mb-5">
            <span className="block text-[#F5F5F2]">Monte sua</span>
            <span className="block text-[#F2C32C]">Pizza</span>
          </h2>
          <p className="text-base sm:text-lg text-[#F5F5F2]/80 leading-relaxed max-w-[36ch] mb-7">
            Escolha seus sabores e crie uma pizza meio a meio do seu jeito.
          </p>

          <button
            type="button"
            onClick={onOpenConfigurator}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm sm:text-base hover:bg-[#FFCF3F] transition-colors cursor-pointer min-h-[52px] shadow-lg shadow-[#F2C32C]/15"
          >
            <Pizza className="w-4 h-4 shrink-0" />
            Começar Agora
          </button>

          <p className="text-xs text-[#A9A9A5] mt-5">
            Regra configurada: {pricingRuleLabel}
          </p>
        </div>

        {/* Single realistic divided circular pizza resting on warm dark wood pedestal glow */}
        <div className="lg:col-span-7 flex justify-center">
          <button
            type="button"
            onClick={onOpenConfigurator}
            className="group relative p-4 sm:p-6 rounded-full cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F2C32C]"
            aria-label="Abrir configurador de pizza meio a meio"
          >
            {/* Subtle wooden/warm rim backdrop matching concept image */}
            <div
              className="absolute inset-0 rounded-full bg-gradient-to-br from-[#6E472B]/55 via-[#3B2618]/45 to-[#111111] blur-[1px] border border-[#8A5E3B]/40 shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
              aria-hidden="true"
            />
            <div className="relative w-[270px] h-[270px] sm:w-[370px] sm:h-[370px] rounded-full overflow-hidden bg-[#111111] shadow-2xl">
              <div
                className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]"
                style={{ clipPath: 'inset(0 50% 0 0)' }}
              >
                <SafeImage
                  src={leftImage}
                  alt={`Metade ${leftName}`}
                  className="w-full h-full object-cover scale-[1.05]"
                />
              </div>
              <div
                className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]"
                style={{ clipPath: 'inset(0 0 0 50%)' }}
              >
                <SafeImage
                  src={rightImage}
                  alt={`Metade ${rightName}`}
                  className="w-full h-full object-cover scale-[1.05]"
                />
              </div>
              {/* Razor-thin realistic center divider line */}
              <div
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#F5F5F2]/85 shadow-[0_0_10px_rgba(0,0,0,0.75)]"
                aria-hidden="true"
              />
              <div className="absolute left-5 bottom-8 bg-[#111111]/85 backdrop-blur-sm text-[#F5F5F2] text-[11px] font-semibold px-3 py-1.5 rounded-full border border-white/10">
                {leftName}
              </div>
              <div className="absolute right-5 bottom-8 bg-[#111111]/85 backdrop-blur-sm text-[#F5F5F2] text-[11px] font-semibold px-3 py-1.5 rounded-full border border-white/10">
                {rightName}
              </div>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}

interface OurSpaceSectionProps {
  config: StoreConfig;
}

const REAL_PHOTOS_GALLERY = [
  {
    src: ASSETS.facadeFront,
    alt: 'Fachada oficial da PRIMO PIZZERIA com colunas amarelas e letreiro preto na Av. Presidente Kennedy, 899',
    caption: 'Fachada oficial · Av. Presidente Kennedy, 899',
  },
  {
    src: ASSETS.interiorHall,
    alt: 'Salão principal industrial da PRIMO PIZZERIA com mesas de madeira, colunas amarelas e espaço kids no mezanino',
    caption: 'Salão industrial, colunas amarelas e espaço kids',
  },
  {
    src: ASSETS.entranceMat,
    alt: 'Tapete com a logomarca PRIMO PIZZERIA na entrada conduzindo ao balcão e às mesas',
    caption: 'Recepção e acesso ao salão',
  },
  {
    src: ASSETS.interiorAtrium,
    alt: 'Pé-direito duplo com claraboia natural e mesas de madeira na PRIMO PIZZERIA',
    caption: 'Ambiente amplo com iluminação natural',
  },
  {
    src: ASSETS.facadeAngle,
    alt: 'Vista lateral da fachada da PRIMO PIZZERIA na Avenida Presidente Kennedy',
    caption: 'Acesso fácil na Av. Presidente Kennedy',
  },
  {
    src: ASSETS.facadeStreet,
    alt: 'Localização da PRIMO PIZZERIA no bairro Santa Paula em São Caetano do Sul',
    caption: 'Santa Paula · São Caetano do Sul — SP',
  },
];

export function OurSpaceSection({ config }: OurSpaceSectionProps) {
  const scrollToGallery = () => {
    document.getElementById('galeria-primo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="nossa-pizzaria" className="bg-[#111111] text-[#F5F5F2] overflow-hidden">
      {/* Diagonal Split Banner reproducing the master concept layout */}
      <div className="relative grid grid-cols-1 lg:grid-cols-12 min-h-[420px] lg:min-h-[470px] border-y border-white/10">
        {/* Left photographic mosaic: real facade + real dining hall */}
        <div className="lg:col-span-7 relative grid grid-cols-2 min-h-[300px] sm:min-h-[360px] lg:min-h-full bg-[#181818]">
          <div className="relative overflow-hidden">
            <SafeImage
              src={ASSETS.facadeFront}
              alt="Fachada amarela e painel preto da PRIMO PIZZERIA"
              className="w-full h-full object-cover object-[center_42%]"
            />
          </div>
          <div className="relative overflow-hidden border-l-2 border-[#F2C32C]/65">
            <SafeImage
              src={ASSETS.interiorHall}
              alt="Salão interno moderno da PRIMO PIZZERIA"
              className="w-full h-full object-cover object-center"
            />
          </div>
          {/* Diagonal mask separating photos from text panel on desktop */}
          <div
            className="hidden lg:block absolute inset-y-0 -right-1 w-24 bg-[#111111]"
            style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%, 82% 0)' }}
            aria-hidden="true"
          />
          <div
            className="hidden lg:block absolute inset-y-0 right-[5px] w-24 pointer-events-none"
            aria-hidden="true"
          >
            <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="88" y1="0" x2="6" y2="100" stroke="#F2C32C" strokeWidth="1.2" strokeOpacity="0.85" />
            </svg>
          </div>
        </div>

        {/* Right brand copy column */}
        <div className="lg:col-span-5 flex flex-col justify-center px-6 sm:px-10 lg:px-14 py-12 lg:py-16 bg-[#111111]">
          <h2 className="font-display font-black uppercase italic text-3xl sm:text-4xl tracking-tight mb-4">
            <span className="text-[#F5F5F2]">Nosso </span>
            <span className="text-[#F2C32C]">Espaço</span>
          </h2>
          <p className="text-base text-[#F5F5F2]/80 leading-relaxed max-w-[38ch] mb-4">
            Um ambiente moderno, industrial e acolhedor para você e sua família — com salão amplo, colunas amarelas características e espaço kids.
          </p>
          <p className="text-xs sm:text-sm text-[#A9A9A5] mb-7">
            PRIMO PIZZERIA — Mais que pizza, bons momentos.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToGallery}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[#F2C32C] text-[#F5F5F2] font-display font-semibold text-sm hover:bg-[#F2C32C] hover:text-[#111111] transition-colors cursor-pointer min-h-[48px]"
            >
              Conheça a Primo
              <ArrowRight className="w-4 h-4" />
            </button>
            {config.googleMapsUrl && (
              <a
                href={config.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#F2C32C] hover:underline px-2 py-2"
              >
                <MapPin className="w-4 h-4" />
                Ver rota
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Curated editorial grid displaying ALL 6 real attached photographs */}
      <div id="galeria-primo" className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#F2C32C] mb-1">
              Fotografias reais da unidade
            </p>
            <h3 className="font-display font-bold text-2xl text-[#F5F5F2]">
              Santa Paula · São Caetano do Sul
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-[#A9A9A5]">
            {config.openingHours}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {REAL_PHOTOS_GALLERY.map((photo) => (
            <figure
              key={photo.src}
              className="group relative rounded-2xl overflow-hidden bg-[#181818] border border-white/10 aspect-[4/3]"
            >
              <SafeImage
                src={photo.src}
                alt={photo.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#111111]/95 via-[#111111]/55 to-transparent text-xs font-medium text-[#F5F5F2]/95">
                {photo.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ReviewsTrustSectionProps {
  config: StoreConfig;
}

export function ReviewsTrustSection({ config }: ReviewsTrustSectionProps) {
  return (
    <section className="py-16 sm:py-20 bg-[#181818] border-t border-white/8 text-[#F5F5F2]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Flanked golden heading reproducing concept rhythm */}
        <div className="flex items-center gap-5 sm:gap-8 mb-10">
          <div className="flex-1 heading-rule" aria-hidden="true" />
          <h2 className="font-display font-black uppercase text-xl sm:text-2xl md:text-3xl tracking-tight text-center shrink-0">
            O que nossos clientes dizem
          </h2>
          <div className="flex-1 heading-rule" aria-hidden="true" />
        </div>

        {/* Honest verified-only layout: zero fabricated reviews, ratings or counts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-[#111111] border border-white/10 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#F2C32C] mb-3">
                <Star className="w-5 h-5" />
                <span className="font-display font-bold text-sm text-[#F5F5F2]">
                  Avaliações no Google
                </span>
              </div>
              <p className="text-sm text-[#A9A9A5] leading-relaxed">
                Exibimos apenas avaliações reais. Confira as notas e comentários verificados diretamente no perfil da PRIMO PIZZERIA no Google.
              </p>
            </div>
            {config.googleReviewsUrl && (
              <a
                href={config.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#F2C32C] hover:underline mt-5"
              >
                Ver no Google
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="rounded-2xl bg-[#111111] border border-white/10 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#F2C32C] mb-3">
                <MapPin className="w-5 h-5" />
                <span className="font-display font-bold text-sm text-[#F5F5F2]">
                  Nossa localização
                </span>
              </div>
              <p className="text-sm text-[#A9A9A5] leading-relaxed">
                {config.address}
              </p>
            </div>
            {config.googleMapsUrl && (
              <a
                href={config.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#F2C32C] hover:underline mt-5"
              >
                Abrir no Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <div className="rounded-2xl bg-[#111111] border border-white/10 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#F2C32C] mb-3">
                <MessageCircle className="w-5 h-5" />
                <span className="font-display font-bold text-sm text-[#F5F5F2]">
                  Atendimento direto
                </span>
              </div>
              <p className="text-sm text-[#A9A9A5] leading-relaxed">
                Dúvidas sobre sabores, rodízio, reservas para grupos ou entrega na região? Fale com nossa equipe pelo WhatsApp.
              </p>
            </div>
            <a
              href={`https://wa.me/${config.whatsappNumber.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#F2C32C] hover:underline mt-5"
            >
              Chamar no WhatsApp
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

interface FooterProps {
  config: StoreConfig;
  onNavigateSection: (id: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({ config, onNavigateSection, onOpenAdmin }: FooterProps) {
  return (
    <footer
      id="contato"
      className="bg-[#111111] text-[#F5F5F2] pt-12 pb-8 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top bar matching master concept footer */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6 lg:gap-8">
            <button
              type="button"
              onClick={() => onNavigateSection('inicio')}
              className="cursor-pointer self-start"
              aria-label="PRIMO PIZZERIA"
            >
              <PrimoLogo variant="light" size="md" />
            </button>

            <div className="hidden sm:block h-10 w-px bg-[#F2C32C]/45" aria-hidden="true" />

            <div className="flex items-start gap-2.5 text-sm text-[#F5F5F2]/85 max-w-[34ch]">
              <MapPin className="w-5 h-5 text-[#F2C32C] shrink-0 mt-0.5" />
              <span>{config.address}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 pr-2 sm:border-r sm:border-[#F2C32C]/40">
              {config.instagramUrl && (
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram PRIMO PIZZERIA"
                  className="w-10 h-10 rounded-full border border-[#F2C32C]/50 text-[#F2C32C] flex items-center justify-center hover:bg-[#F2C32C] hover:text-[#111111] transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {config.googleMapsUrl && (
                <a
                  href={config.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Localização no Google Maps"
                  className="w-10 h-10 rounded-full border border-[#F2C32C]/50 text-[#F2C32C] flex items-center justify-center hover:bg-[#F2C32C] hover:text-[#111111] transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                </a>
              )}
            </div>

            <a
              href={`https://wa.me/${config.whatsappNumber.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#F2C32C] text-[#111111] font-display font-bold text-sm hover:bg-[#FFCF3F] transition-colors min-h-[48px]"
            >
              <MessageCircle className="w-4 h-4" />
              Fazer Pedido pelo WhatsApp
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A9A9A5]">
          <p>
            © {new Date().getFullYear()} {config.storeName}. Cardápio e valores demonstrativos editáveis no painel.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onNavigateSection('cardapio')}
              className="hover:text-[#F2C32C] transition-colors cursor-pointer"
            >
              Cardápio
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('nossa-pizzaria')}
              className="hover:text-[#F2C32C] transition-colors cursor-pointer"
            >
              Nossa Pizzaria
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-[#F2C32C] transition-colors cursor-pointer"
            >
              Área administrativa
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
