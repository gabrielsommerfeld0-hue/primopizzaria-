interface PrimoLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

/**
 * Precision vectorization of the official PRIMO PIZZERIA logomark observed on
 * the facade signboard and entrance doormat:
 * - Bold, wide geometric PRIMO lettering
 * - Signature yellow triangular pizza slice nested in the upper-right cutout of "O"
 * - Spaced yellow PIZZERIA flanked by horizontal yellow bars
 */
export function PrimoLogo({
  variant = 'light',
  size = 'md',
  showTagline = false,
  className = '',
}: PrimoLogoProps) {
  const letterFill = variant === 'light' ? '#F5F5F2' : '#111111';
  const brandYellow = '#F2C32C';
  const sliceCutStroke = variant === 'light' ? '#111111' : '#F5F5F2';

  const dimensions =
    size === 'sm'
      ? { width: 122, height: showTagline ? 46 : 36 }
      : size === 'lg'
        ? { width: 224, height: showTagline ? 84 : 64 }
        : size === 'xl'
          ? { width: 310, height: showTagline ? 114 : 88 }
          : { width: 150, height: showTagline ? 56 : 44 };

  return (
    <span className={`inline-flex items-center shrink-0 select-none ${className}`}>
      <svg
        width={dimensions.width}
        height={dimensions.height}
        viewBox={showTagline ? '0 0 268 96' : '0 0 268 74'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="PRIMO PIZZERIA"
      >
        <g fill={letterFill}>
          {/* P — wide modern geometric stem with subtle cutout */}
          <path d="M8 10H40C50.2 10 56.2 15.5 56.2 24C56.2 32.5 50.2 38 40 38H20V50H8V10ZM20 19.2V28.8H38.4C42.2 28.8 44.5 27.1 44.5 24C44.5 20.9 42.2 19.2 38.4 19.2H20Z" />
          {/* R — wide geometric stance */}
          <path d="M64 10H96.5C106.4 10 112.4 15.1 112.4 23.2C112.4 29.4 108.8 33.9 102.6 35.8L114.2 50H100.2L90.4 37.2H76V50H64V10ZM76 19.2V28H94.8C98.5 28 100.7 26.4 100.7 23.6C100.7 20.8 98.5 19.2 94.8 19.2H76Z" />
          {/* I */}
          <rect x="122" y="10" width="12" height="40" />
          {/* M — wide angular apex */}
          <path d="M144 10H157L172.5 34L188 10H201V50H189.4V26.2L176.2 46.2H168.8L155.6 26.2V50H144V10Z" />
          {/* O — open upper-right ring housing the official triangular yellow slice */}
          <path d="M244.8 33.6C242.9 39.2 238 42.4 231.5 42.4C223 42.4 217.5 37.2 217.5 30C217.5 22.8 223 17.6 231.5 17.6C233.9 17.6 236.2 18.1 238.1 19L245.1 10.7C241.2 8.8 236.5 7.8 231.5 7.8C215.9 7.8 205.2 16.9 205.2 30C205.2 43.1 215.9 52.2 231.5 52.2C244.8 52.2 254.8 44.8 257.2 33.8L244.8 33.6Z" />
        </g>

        {/* Official triangular yellow pizza slice nested in the O */}
        <g transform="translate(232 6) rotate(13)">
          <path
            d="M2.5 25L15 2C20.8 4.4 25.8 8.9 29 14.8L2.5 25Z"
            fill={brandYellow}
            stroke={sliceCutStroke}
            strokeWidth="1.4"
          />
          <path
            d="M15 2C20.8 4.4 25.8 8.9 29 14.8L26 16.1C23.1 11 18.9 7.3 13.7 5.2L15 2Z"
            fill="#C79214"
          />
          <circle cx="14.5" cy="14.8" r="2.1" fill="#8C2F1A" />
          <circle cx="20.5" cy="11.6" r="1.8" fill="#8C2F1A" />
          <circle cx="11.2" cy="19.6" r="1.6" fill="#8C2F1A" />
        </g>

        {/* Yellow horizontal bars flanking spaced yellow PIZZERIA */}
        <line
          x1="8"
          y1="64"
          x2="70"
          y2="64"
          stroke={brandYellow}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <text
          x="134"
          y="68.8"
          textAnchor="middle"
          fill={brandYellow}
          fontFamily="Montserrat, sans-serif"
          fontWeight="800"
          fontSize="14.2"
          letterSpacing="5.6"
        >
          PIZZERIA
        </text>
        <line
          x1="198"
          y1="64"
          x2="260"
          y2="64"
          stroke={brandYellow}
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {showTagline && (
          <text
            x="134"
            y="89"
            textAnchor="middle"
            fill={variant === 'light' ? '#D6D6D2' : '#4A4A46'}
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="600"
            fontSize="9.6"
            letterSpacing="2.2"
          >
            MAIS QUE PIZZA, BONS MOMENTOS.
          </text>
        )}
      </svg>
    </span>
  );
}

/**
 * Isolated brand symbol ("O" ring + official yellow pizza slice) for compact spaces.
 */
export function PrimoSymbol({
  variant = 'light',
  size = 36,
  className = '',
}: {
  variant?: 'light' | 'dark';
  size?: number;
  className?: string;
}) {
  const ringFill = variant === 'light' ? '#F5F5F2' : '#111111';
  const strokeCut = variant === 'light' ? '#111111' : '#F5F5F2';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Símbolo PRIMO PIZZERIA"
    >
      <path
        d="M36 42A16 16 0 1 1 32 14L27 21A8.5 8.5 0 1 0 36 33Z"
        fill={ringFill}
      />
      <path
        d="M29 33.5L40 12C46.5 14.5 51.2 19 54 25L29 33.5Z"
        fill="#F2C32C"
        stroke={strokeCut}
        strokeWidth="1.5"
      />
      <circle cx="40.5" cy="23" r="2.3" fill="#8C2F1A" />
      <circle cx="46" cy="20" r="1.9" fill="#8C2F1A" />
      <circle cx="36.5" cy="28" r="1.8" fill="#8C2F1A" />
    </svg>
  );
}
