import React from 'react';

interface RepopLogoProps {
  className?: string;
}

/**
 * Geometric extended RE:POP wordmark matching the promo UI identity (#E85A9C).
 */
export const RepopLogo: React.FC<RepopLogoProps> = ({ className = 'h-8 w-auto' }) => {
  return (
    <svg
      width="136"
      height="32"
      viewBox="0 0 400 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="RE:POP"
      role="img"
    >
      {/* Wide R */}
      <path
        d="M6 6H64C88 6 102 18 102 36C102 51 92 61 74 64L104 84H80L53 65H21V84H6V6ZM21 19V52H62C77 52 86 46 86 36C86 25 77 19 62 19H21Z"
        fill="#E85A9C"
      />
      {/* Narrow E */}
      <path
        d="M114 6H150V19H129V38H146V51H129V71H150V84H114V6Z"
        fill="#E85A9C"
      />
      {/* Square Colon : */}
      <rect x="160" y="29" width="13" height="13" fill="#E85A9C" />
      <rect x="160" y="57" width="13" height="13" fill="#E85A9C" />
      {/* P */}
      <path
        d="M185 6H212C228 6 237 16 237 32C237 48 228 58 212 58H200V84H185V6ZM200 19V45H211C219 45 223 40 223 32C223 24 219 19 211 19H200Z"
        fill="#E85A9C"
      />
      {/* Large Wide Circular O */}
      <path
        d="M286 5C316 5 335 22 335 45C335 68 316 85 286 85C256 85 237 68 237 45C237 22 256 5 286 5ZM286 18C265 18 253 29 253 45C253 61 265 72 286 72C307 72 319 61 319 45C319 29 307 18 286 18Z"
        fill="#E85A9C"
      />
      {/* P */}
      <path
        d="M342 6H369C385 6 394 16 394 32C394 48 385 58 369 58H357V84H342V6ZM357 19V45H368C376 45 380 40 380 32C380 24 376 19 368 19H357Z"
        fill="#E85A9C"
      />
    </svg>
  );
};

interface FloatingStatusPillProps {
  dotColor: 'pink' | 'green' | 'ink';
  text: string;
  className?: string;
}

export const FloatingStatusPill: React.FC<FloatingStatusPillProps> = ({
  dotColor,
  text,
  className = '',
}) => {
  const dotMap = {
    pink: 'bg-[#E85A9C]',
    green: 'bg-[#16A34A]',
    ink: 'bg-[#18181B]',
  };

  return (
    <div
      className={`repop-float-pill inline-flex items-center gap-2 rounded-full border border-[#18181B]/6 px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#18181B] whitespace-nowrap shrink-0 ${className}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${dotMap[dotColor]}`} aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
};
