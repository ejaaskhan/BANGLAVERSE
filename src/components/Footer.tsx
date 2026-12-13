import { Link, useLocation, useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext'; import { useAuth } from '../contexts/AuthContext';
import { MODULES } from '../data/modules';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onReplaySplash: () => void;
}

export function Footer({ onReplaySplash }: FooterProps) {
  const { language, setLanguage, t, pick } = useLanguage(); const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const jumpToSection = (sectionId: string) => {
    if (location.pathname === '/') {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  return (
    <footer className="border-t border-white/10 bg-[#061428] text-slate-300">
      <div className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <BrandLogo variant="full" />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-slate-300">
              {t.footer.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span>{t.brand.taglineEn}</span>
              <span aria-hidden="true">·</span>
              <span className="font-bn text-slate-300">{t.brand.taglineBn}</span>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 p-1">
                <button
                  type="button"
                  onClick={() => setLanguage('bn')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    language === 'bn' ? 'bg-white text-[#061428]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    language === 'en' ? 'bg-white text-[#061428]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  English
                </button>
              </div>

              <button
                type="button"
                onClick={onReplaySplash}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.footer.replaySplash}</span>
              </button>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-sm font-semibold text-white">{t.footer.navTitle}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToSection('about')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToSection('services')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.services}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToSection('ecosystem')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.explore}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToSection('contact')}
                  className="transition-colors hover:text-white"
                >
                  {t.nav.contact}
                </button>
              </li>
              <li>
                <Link to="/search" className="transition-colors hover:text-white">
                  {language === 'bn' ? 'সমন্বিত অনুসন্ধান' : 'Unified Search'}
                </Link>
              </li>
            </ul>
          </div>

          {/* Service Modules Column */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm font-semibold text-white">
              {t.footer.modulesTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {MODULES.map((mod) => (
                <li key={mod.slug}>
                  <Link
                    to={`/modules/${mod.slug}`}
                    className="transition-colors hover:text-white"
                  >
                    {pick(mod.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account Column */}
          <div className="lg:col-span-2">
            <h2 className="font-display text-sm font-semibold text-white">
              {t.footer.accountTitle}
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>{user ? <button type="button" onClick={() => void signOut()} className="transition-colors hover:text-white">{language === 'bn' ? 'লগআউট' : 'Logout'}</button> : <Link to="/login" className="transition-colors hover:text-white">{t.footer.loginLink}</Link>}</li>
              {!user && <li><Link to="/register" className="transition-colors hover:text-white">{t.footer.registerLink}</Link></li>}
              <li>
                <Link to="/dashboard" className="transition-colors hover:text-white">
                  {t.footer.dashboardLink}
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition-colors hover:text-white">
                  {language === 'bn' ? 'সেন্ট্রাল অ্যাডমিন' : 'Central Admin'}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Quiet Copyright & Developer Credit Row */}
        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>{t.brand.copyright}</p>
          <p className="font-medium text-slate-300">{t.brand.developer}</p>
        </div>
        <p className="mt-4 text-center text-xs leading-relaxed text-slate-400 sm:text-left">
          Location data source: Bangladesh Bureau of Statistics (BBS) Census 2022 &amp; DGHS
          <span className="font-bn block sm:inline">
            {' '}· অবস্থান তথ্যের উৎস: বাংলাদেশ পরিসংখ্যান ব্যুরো (BBS) আদমশুমারি ২০২২ ও DGHS
          </span>
        </p>
      </div>
    </footer>
  );
}
