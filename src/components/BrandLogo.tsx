import { useState } from 'react';
import { BANGLAVERSE_LOGO_PATH } from '../data/modules';

interface BrandLogoProps {
  variant?: 'compact' | 'full' | 'splash';
  className?: string;
}

export function BrandLogo({ variant = 'compact', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'splash') {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-[1.75rem] bg-white shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/25 ${className}`}
      >
        {!imgFailed ? (
          <img
            src={BANGLAVERSE_LOGO_PATH}
            alt="BANGLAVERSE Logo"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="block h-40 w-60 object-cover sm:h-48 sm:w-72"
          />
        ) : (
          <FallbackBrandEmblem size="lg" />
        )}
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-slate-200/80 ${className}`}
      >
        {!imgFailed ? (
          <img
            src={BANGLAVERSE_LOGO_PATH}
            alt="BANGLAVERSE Logo"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-14 w-auto object-contain"
          />
        ) : (
          <FallbackBrandEmblem size="md" />
        )}
      </div>
    );
  }

  // Compact header lockup: clean single-line brand zone without subtitle clutter
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      {!imgFailed ? (
        <img
          src={BANGLAVERSE_LOGO_PATH}
          alt="BANGLAVERSE"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-9 w-auto object-contain"
        />
      ) : (
        <FallbackBrandEmblem size="sm" />
      )}
    </span>
  );
}

function FallbackBrandEmblem({ size }: { size: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'lg' ? 'h-16 w-16' : size === 'md' ? 'h-10 w-10' : 'h-8 w-8';
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={dim}
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="28" fill="#061428" />
        <circle cx="32" cy="32" r="24" stroke="#06B6D4" strokeWidth="1.5" strokeOpacity="0.45" />
        <circle cx="32" cy="32" r="14" fill="#F42A41" />
        <path
          d="M21 18H35C41 18 44 21 44 25.5C44 28.5 42 30.5 39.5 31.5C43 32.5 45.5 35 45.5 39C45.5 44 41.5 47 35 47H21V18Z"
          fill="#006A4E"
          fillOpacity="0.92"
        />
        <path
          d="M29.5 23.5L34 26L33 30.5L36 33.5L33.5 39L30 37.5L28 32L29.5 23.5Z"
          fill="#FFFFFF"
        />
      </svg>
      <span className="font-display text-lg font-extrabold tracking-tight whitespace-nowrap">
        <span className="text-[#006A4E]">BANGLA</span>
        <span className="text-[#F42A41]">VERSE</span>
      </span>
    </div>
  );
}
