import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { BrandLogo } from './BrandLogo';
import { DigitalGlobe } from './DigitalGlobe';

interface SplashScreenProps {
  onComplete: () => void;
}

const PARTICLES = [
  { top: '14%', left: '12%', size: 4, delay: '0s', color: '#06B6D4' },
  { top: '24%', left: '84%', size: 5, delay: '0.8s', color: '#10B981' },
  { top: '38%', left: '20%', size: 3, delay: '1.4s', color: '#F42A41' },
  { top: '58%', left: '88%', size: 4, delay: '0.5s', color: '#06B6D4' },
  { top: '68%', left: '14%', size: 4, delay: '1.1s', color: '#10B981' },
  { top: '18%', left: '54%', size: 3, delay: '1.7s', color: '#FFFFFF' },
  { top: '76%', left: '72%', size: 3, delay: '0.3s', color: '#F42A41' },
];

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const totalDurationMs = prefersReducedMotion ? 750 : 2100;
    const startTime = performance.now();
    let frameId = 0;
    let closeTimeout: number | undefined;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.round((elapsed / totalDurationMs) * 100));
      setProgress(pct);

      if (elapsed < totalDurationMs) {
        frameId = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        closeTimeout = window.setTimeout(onComplete, prefersReducedMotion ? 120 : 380);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      if (closeTimeout !== undefined) {
        window.clearTimeout(closeTimeout);
      }
    };
  }, [onComplete]);

  const handleSkip = () => {
    setExiting(true);
    window.setTimeout(onComplete, 180);
  };

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="BANGLAVERSE Initialization"
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#061428] text-white transition-opacity duration-300 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Top Bar with Skip button */}
      <div className="relative z-20 flex items-center justify-end px-5 pt-5 sm:px-8 sm:pt-6">
        <button
          type="button"
          onClick={handleSkip}
          className="min-h-[40px] rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06B6D4] whitespace-nowrap shrink-0"
        >
          {t.splash.skip}
        </button>
      </div>

      {/* Subtle Light Particles */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="animate-bv-particle absolute rounded-full"
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      {/* Animated Bangladesh Red & Green Light Waves */}
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-12 left-0 z-0 h-44 w-full sm:h-56"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="splashWaveGreen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#006A4E" stopOpacity="0" />
            <stop offset="35%" stopColor="#006A4E" stopOpacity="0.65" />
            <stop offset="70%" stopColor="#06B6D4" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#006A4E" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="splashWaveRed" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F42A41" stopOpacity="0" />
            <stop offset="48%" stopColor="#F42A41" stopOpacity="0.65" />
            <stop offset="82%" stopColor="#F42A41" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#F42A41" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,192 C280,104 560,264 880,168 C1120,96 1300,148 1440,128"
          fill="none"
          stroke="url(#splashWaveGreen)"
          strokeWidth="3.5"
          className="animate-bv-wave"
        />
        <path
          d="M0,224 C320,276 620,128 960,204 C1180,252 1340,196 1440,176"
          fill="none"
          stroke="url(#splashWaveRed)"
          strokeWidth="2.5"
          className="animate-bv-wave-delayed"
        />
      </svg>

      {/* Center Stage: Digital Globe + Logo + Bilingual Identity + Circular Loader */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="relative flex flex-col items-center">
          {/* Background Rotating Digital Globe */}
          <div className="pointer-events-none absolute -top-14 opacity-45 sm:-top-16">
            <DigitalGlobe compact />
          </div>

          {/* Logo Reveal */}
          <div className="animate-bv-logo relative z-10">
            <BrandLogo variant="splash" />
          </div>

          {/* Brand Name & Bilingual Taglines */}
          <div className="relative z-10 mt-6 space-y-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              <span className="text-[#10B981]">BANGLA</span>
              <span className="text-[#F42A41]">VERSE</span>
            </h1>
            <p className="font-display text-sm font-medium tracking-wide text-slate-200 sm:text-base">
              {t.brand.taglineEn}
            </p>
            <p className="font-bn text-base font-medium text-[#67E8F9] sm:text-lg">
              {t.brand.taglineBn}
            </p>
          </div>

          {/* Circular Loading Indicator */}
          <div className="relative z-10 mt-7 flex flex-col items-center gap-2.5">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                <circle
                  cx="28"
                  cy="28"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={radius}
                  fill="none"
                  stroke="#06B6D4"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset] duration-75"
                />
              </svg>
              <span className="font-mono-num absolute text-xs font-medium text-slate-200">
                {progress}%
              </span>
            </div>
            <p className="text-xs text-slate-300">
              {progress >= 100 ? t.splash.ready : t.splash.loading}
            </p>
          </div>
        </div>
      </main>

      {/* Bangladesh Landmarks Horizon Silhouette (Jatiyo Smriti Soudho, Shaheed Minar, Padma Bridge & Dhaka Skyline) */}
      <div className="relative z-10 w-full">
        <svg
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="block h-16 w-full text-[#0B203D] sm:h-20"
          aria-hidden="true"
        >
          {/* Subtle Skyline & Landmarks */}
          <path
            fill="currentColor"
            fillOpacity="0.92"
            d="M0,110 L0,82 L55,82 L55,58 L82,58 L82,82 L120,82 L120,44 L148,44 L148,82 L195,82 L212,26 L222,82 L236,16 L248,82 L262,28 L272,82 L310,82 L338,68 L368,68 L398,82 L445,82 L465,64 L520,64 L540,82 L610,82 L610,50 L622,50 L622,82 L636,36 L662,36 L662,82 L676,50 L688,50 L688,82 L760,82 L810,56 L860,82 L910,56 L960,82 L1010,56 L1060,82 L1130,82 L1130,42 L1162,42 L1162,82 L1190,82 L1190,30 L1224,30 L1224,82 L1265,82 L1265,54 L1305,54 L1305,82 L1360,82 L1360,48 L1396,48 L1396,82 L1440,82 L1440,110 Z"
          />
          {/* Padma Bridge subtle truss accent */}
          <line x1="760" y1="82" x2="1060" y2="82" stroke="#06B6D4" strokeOpacity="0.35" strokeWidth="1.5" />
          {/* Jatiyo Smriti Soudho crisp edge highlight */}
          <polyline
            points="212,82 236,16 260,82"
            fill="none"
            stroke="#10B981"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
        </svg>

        {/* Credits Bar */}
        <footer className="border-t border-white/10 bg-[#040E1D] px-6 py-3.5 text-center">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-1 text-xs text-slate-300 sm:flex-row">
            <span>{t.brand.developer}</span>
            <span>{t.brand.copyright}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
