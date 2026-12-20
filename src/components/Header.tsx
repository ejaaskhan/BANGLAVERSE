import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { BrandLogo } from './BrandLogo';
import { MODULES } from '../data/modules';

const DESKTOP_BREAKPOINT_PX = 1024;

export function Header() {
  const { language, setLanguage, t, pick } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Global Ctrl+K / Cmd+K shortcut to open Unified Search (/search)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        e.preventDefault();
        setMobileOpen(false);
        navigate('/search');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  // Auto-close mobile drawer whenever route/hash changes
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search, location.hash]);

  // Auto-close mobile drawer when viewport resizes to desktop width (>= 1024px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT_PX) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Lock background html/body scroll while mobile drawer is open & close on Escape
  useEffect(() => {
    if (!mobileOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [mobileOpen]);

  const navItems = [
    { label: t.nav.home, to: '/', sectionId: 'top' },
    { label: t.nav.about, to: '/#about', sectionId: 'about' },
    { label: t.nav.services, to: '/#services', sectionId: 'services' },
    { label: t.nav.explore, to: '/#ecosystem', sectionId: 'ecosystem' },
    { label: t.nav.contact, to: '/#contact', sectionId: 'contact' },
  ];

  const handleNavClick = (sectionId: string, to: string) => {
    const wasOpen = mobileOpen;
    setMobileOpen(false);

    const runScroll = () => {
      if (sectionId === 'top') {
        if (location.pathname !== '/') {
          navigate('/');
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      if (location.pathname === '/') {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
      navigate(to);
    };

    if (wasOpen) {
      // Wait for scroll-lock cleanup to run before scrolling the page
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(runScroll);
      });
    } else {
      runScroll();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#061428]/95 text-white shadow-[0_8px_30px_rgba(6,20,40,0.35)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
          {/* Zone 1: Clean Brand Lockup */}
          <Link
            to="/"
            onClick={() => handleNavClick('top', '/')}
            className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
            aria-label="BANGLAVERSE Home"
          >
            <BrandLogo variant="compact" className="overflow-hidden rounded-md bg-white px-1.5 py-0.5 ring-1 ring-white/20" />
          </Link>

          {/* Zone 2: Single-line Primary Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 text-sm font-medium text-slate-200 lg:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => handleNavClick(item.sectionId, item.to)}
                className="relative py-1 text-slate-200 transition-colors hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400 whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-emerald-400 after:transition-all hover:after:w-full"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Unified Search Trigger, Language Switcher & Primary Action */}
          <div className="hidden items-center gap-2.5 shrink-0 lg:flex">
            <Link
              to="/search"
              aria-label={language === 'bn' ? 'সমন্বিত অনুসন্ধান (Ctrl+K)' : 'Unified Search (Ctrl+K)'}
              title={language === 'bn' ? 'অনুসন্ধান (Ctrl+K)' : 'Search (Ctrl+K)'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                location.pathname === '/search'
                  ? 'border-emerald-400/70 bg-emerald-400/15 text-emerald-300'
                  : 'border-white/15 text-slate-200 hover:bg-white/10 hover:text-emerald-300'
              }`}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-lg bg-white/10 p-1 ring-1 ring-white/10"
            >
              <button
                type="button"
                onClick={() => setLanguage('bn')}
                aria-pressed={language === 'bn'}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  language === 'bn'
                    ? 'bg-[#006A4E] text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                aria-pressed={language === 'en'}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                  language === 'en'
                    ? 'bg-[#006A4E] text-white shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <Link
              to={user ? '/dashboard' : '/login'}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#006A4E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#007A5A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 whitespace-nowrap shrink-0"
            >
              {user ? t.nav.dashboard : t.nav.loginRegister}
            </Link>
          </div>

          {/* Mobile Controls (compact single row, respects 15% sticky height cap) */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/search"
              onClick={() => setMobileOpen(false)}
              aria-label={language === 'bn' ? 'অনুসন্ধান' : 'Search'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-slate-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
              className="min-h-[40px] rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 whitespace-nowrap shrink-0"
            >
              {language === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? t.nav.closeMenu : t.nav.menuLabel}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 text-slate-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fixed Mobile Navigation Drawer Overlay (portaled to body so backdrop-blur on header never traps fixed positioning) */}
      {mobileOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={language === 'bn' ? 'মোবাইল নেভিগেশন মেনু' : 'Mobile Navigation Menu'}
            className="fixed inset-0 z-50 flex justify-end lg:hidden"
          >
            {/* Dark Backdrop */}
            <button
              type="button"
              aria-label={t.nav.closeMenu}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#061428]/60 backdrop-blur-[1px] transition-opacity"
            />

            {/* Full-Height Slide-Over Panel with Internal Scrolling */}
            <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-l border-white/10 bg-[#061428] text-white shadow-2xl">
              {/* Drawer Header */}
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
                <Link
                  to="/"
                  onClick={() => handleNavClick('top', '/')}
                  className="flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
                  aria-label="BANGLAVERSE Home"
                >
                  <BrandLogo variant="compact" className="overflow-hidden rounded-md bg-white px-1.5 py-0.5 ring-1 ring-white/20" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={t.nav.closeMenu}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 text-slate-100 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Drawer Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-3">
                <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <button
                      key={item.sectionId}
                      type="button"
                      onClick={() => handleNavClick(item.sectionId, item.to)}
                      className="flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium text-slate-200 hover:bg-white/10 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-emerald-400"
                    >
                      {item.label}
                    </button>
                  ))}
                  <Link
                    to="/search"
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-sm font-medium text-emerald-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-emerald-400"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>{language === 'bn' ? 'সমন্বিত অনুসন্ধান' : 'Unified Search'}</span>
                  </Link>
                </nav>

                <div className="mt-4 border-t border-white/10 pt-4">
                  <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                    {language === 'bn' ? 'জাতীয় সেবা মডিউল' : 'Ecosystem Modules'}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {MODULES.map((mod) => (
                      <Link
                        key={mod.slug}
                        to={`/modules/${mod.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="flex min-h-[44px] items-center rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-100 hover:border-emerald-400/70 hover:bg-white/10 hover:text-emerald-300 focus-visible:outline-2 focus-visible:outline-emerald-400"
                      >
                        {pick(mod.name)}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4">
                  <Link
                    to={user ? '/dashboard' : '/login'}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#006A4E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#007A5A]"
                  >
                    {user ? t.nav.dashboard : t.nav.loginRegister}
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}


