import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface ProbashiShellProps {
  children: React.ReactNode;
}

export function ProbashiShell({ children }: ProbashiShellProps) {
  const { language } = useLanguage();
  const location = useLocation();
  const bn = language === 'bn';

  const tabs = [
    { to: '/modules/probashi-connect', label: bn ? 'ওভারভিউ' : 'Overview', exact: true },
    {
      to: '/modules/probashi-connect/countries',
      label: bn ? 'দেশ ও দূতাবাস (২০)' : 'Countries & Embassies (20)',
      matchPrefix: ['/modules/probashi-connect/countries', '/modules/probashi-connect/country'],
    },
    {
      to: '/modules/probashi-connect/services',
      label: bn ? '১০টি মূল সেবা' : 'Core Services (10)',
    },
    {
      to: '/modules/probashi-connect/family-support',
      label: bn ? 'পরিবার সহায়তা' : 'Family Support',
    },
    {
      to: '/modules/probashi-connect/help',
      label: bn ? 'হেল্প ও যোগাযোগ' : 'Help & Contact',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div className="flex items-center gap-3">
              {/* Bespoke Probashi Connect Emblem */}
              <svg
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-9 w-9 shrink-0"
                aria-hidden="true"
              >
                <rect width="40" height="40" rx="10" fill="#061428" />
                <circle cx="20" cy="20" r="11" stroke="#06B6D4" strokeWidth="1.6" />
                <ellipse cx="20" cy="20" rx="5.5" ry="11" stroke="#10B981" strokeWidth="1.4" />
                <line x1="9" y1="20" x2="31" y2="20" stroke="#06B6D4" strokeWidth="1.2" />
                <circle cx="25.5" cy="14.5" r="3" fill="#F42A41" />
              </svg>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-extrabold tracking-tight text-[#061428]">
                    PROBASHI CONNECT
                  </span>
                  <span className="text-xs text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs font-medium text-[#0284C7]">
                    {bn ? 'প্রবাসী ও পরিবার সহায়তা প্ল্যাটফর্ম' : 'Expatriate & Family Support'}
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#006A4E] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{bn ? 'BANGLAVERSE হোম' : 'BANGLAVERSE Home'}</span>
            </Link>
          </div>

          <nav
            aria-label="Probashi Connect sections"
            className="-mb-px flex items-center gap-1 overflow-x-auto pb-0.5"
          >
            {tabs.map((tab) => {
              const normalizedPath = location.pathname.startsWith('/modules/')
                ? location.pathname
                : `/modules${location.pathname}`;
              const isActive = tab.exact
                ? normalizedPath === tab.to
                : tab.matchPrefix
                ? tab.matchPrefix.some((p) => normalizedPath.startsWith(p))
                : normalizedPath.startsWith(tab.to);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`min-h-[42px] border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#006A4E] text-[#006A4E]'
                      : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {children}
    </div>
  );
}
