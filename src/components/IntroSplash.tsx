import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ASSETS } from '../data/defaultCatalog';
import { PrimoLogo } from './PrimoLogo';

const INTRO_SESSION_KEY = 'primo_pizzeria_intro_shown_v2';

interface IntroSplashProps {
  onFinish?: () => void;
}

export function IntroSplash({ onFinish }: IntroSplashProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
    } catch {
      return false;
    }
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const pizzaRef = useRef<HTMLImageElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const dismiss = () => {
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    if (tlRef.current) {
      tlRef.current.kill();
    }
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
        onComplete: () => {
          setVisible(false);
          onFinish?.();
        },
      });
    } else {
      setVisible(false);
      onFinish?.();
    }
  };

  useEffect(() => {
    if (!visible || !containerRef.current) return;

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setVisible(false);
          onFinish?.();
        },
      });
      tlRef.current = tl;

      tl.fromTo(
        glowRef.current,
        { opacity: 0, scale: 0.7 },
        { opacity: 1, scale: 1.08, duration: 0.75, ease: 'power2.out' }
      )
        .fromTo(
          pizzaRef.current,
          { opacity: 0, scale: 0.92, x: 32 },
          { opacity: 0.32, scale: 1.0, x: 0, duration: 0.95, ease: 'power3.out' },
          '-=0.5'
        )
        .fromTo(
          logoRef.current,
          { opacity: 0, scale: 0.9, y: 10 },
          { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: 'power3.out' },
          '-=0.75'
        )
        .to(
          glowRef.current,
          { opacity: 0.65, scale: 1.18, duration: 0.55, ease: 'sine.inOut' },
          '+=0.15'
        )
        .to(containerRef.current, {
          opacity: 0,
          duration: 0.55,
          ease: 'power2.inOut',
        });
    }, containerRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-[#111111] flex flex-col items-center justify-center overflow-hidden px-6"
      role="presentation"
    >
      {/* Subtle golden atmospheric light reveal */}
      <div
        ref={glowRef}
        className="absolute w-[520px] h-[520px] rounded-full pointer-events-none opacity-0"
        style={{
          background:
            'radial-gradient(circle, rgba(242,195,44,0.28) 0%, rgba(242,195,44,0.06) 42%, rgba(17,17,17,0) 72%)',
        }}
        aria-hidden="true"
      />

      {/* Pizza emerging softly behind the brand mark */}
      <img
        ref={pizzaRef}
        src={ASSETS.heroCheesePull}
        alt=""
        aria-hidden="true"
        className="absolute right-0 bottom-0 top-0 h-full w-full md:w-[70%] object-cover object-center opacity-0 pointer-events-none select-none mix-blend-lighten"
      />

      {/* Official vector logo center */}
      <div ref={logoRef} className="relative z-10 opacity-0 flex flex-col items-center">
        <PrimoLogo variant="light" size="xl" showTagline className="max-w-[82vw]" />
      </div>

      {/* Skip button */}
      <button
        type="button"
        onClick={dismiss}
        className="absolute bottom-8 right-6 sm:right-10 z-20 px-4 py-2 rounded-full border border-white/15 bg-black/40 text-xs font-medium text-[#A9A9A5] hover:text-[#F5F5F2] hover:border-[#F2C32C]/60 transition-colors cursor-pointer"
      >
        Pular abertura
      </button>
    </div>
  );
}
