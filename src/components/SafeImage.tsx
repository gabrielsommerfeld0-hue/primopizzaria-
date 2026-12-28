import { useState } from 'react';
import { CupSoda, UtensilsCrossed } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  categoryId?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  categoryId,
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const isDrink = categoryId === 'bebidas';
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#202020] via-[#181818] to-[#111111] text-[#F5F5F2]/80 p-6 text-center select-none"
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-full bg-[#F2C32C]/12 border border-[#F2C32C]/35 flex items-center justify-center text-[#F2C32C] mb-3">
          {isDrink ? <CupSoda className="w-6 h-6" /> : <UtensilsCrossed className="w-6 h-6" />}
        </div>
        {fallbackLabel && (
          <span className="font-display text-sm font-semibold tracking-wide text-[#F5F5F2]/90 line-clamp-2 max-w-[16ch]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
